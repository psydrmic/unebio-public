<?php

namespace App\Http\Controllers;

use App\Http\Requests\PostStoreRequest;
use App\Models\Poll;
use App\Models\Post;
use App\Models\PostReaction;
use App\Services\LinkPreviewService;
use App\Support\FeedPage;
use App\Support\PostImages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $sort = $request->string('sort')->toString() === 'trending' ? 'trending' : 'recent';

        $query = Post::whereNull('city')->whereHas('user');

        if ($sort === 'trending') {
            // Score façon "hot" de Reddit : engagement (likes - dislikes +
            // commentaires pondérés) divisé par l'âge du post en heures,
            // pour que le contenu récent et populaire remonte sans jamais
            // rester bloqué en haut indéfiniment. Limité aux posts des 14
            // derniers jours pour garder un fil pertinent.
            $trendingScoreSql = <<<SQL
                (
                    (SELECT COUNT(*) FROM post_reactions WHERE post_reactions.post_id = posts.id AND post_reactions.type = 'like')
                    - (SELECT COUNT(*) FROM post_reactions WHERE post_reactions.post_id = posts.id AND post_reactions.type = 'dislike')
                    + (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) * 1.5
                ) / ({$this->postAgeInHoursSql()} + 2) as trending_score
                SQL;

            $query->select('posts.*')
                ->selectRaw($trendingScoreSql, [now()->toDateTimeString()])
                ->where('posts.created_at', '>=', now()->subDays(14))
                ->orderByDesc('trending_score');
        } else {
            $query->latest();
        }

        $query->with([
            'user:id,name,username,avatar,city',
            'comments.user:id,name,username,avatar',
            'reactions',
            'poll.options',
            'poll.votes',
        ]);

        $posts = FeedPage::paginate($query, $request, fn (Post $post) => [
            ...$post->toArray(),
            'reactions' => PostReaction::summaryFor($post, auth()->id()),
            'poll' => $this->pollSummary($post),
        ]);

        if ($request->wantsJson()) {
            return response()->json($posts);
        }

        return Inertia::render('posts/index', [
            'posts' => $posts,
            'sort' => $sort,
        ]);
    }

    public function store(PostStoreRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $pollOptions = $validated['poll']['options'] ?? null;
        unset($validated['poll'], $validated['images'], $validated['existing_images'], $validated['sync_images']);

        PostImages::ensureWithinLimit(count(PostImages::uploadedFiles($request)));
        $images = PostImages::storeUploaded($request, 'posts');
        $validated = [...$validated, ...PostImages::attributes($images)];

        if (! $images && ! $pollOptions) {
            $validated = [...$validated, ...$this->resolveLinkPreview($validated['content'] ?? null)];
        }

        $post = $request->user()->posts()->create($validated);

        if ($pollOptions) {
            $this->createPoll($post, $pollOptions);
        }

        $request->user()->gainMana();

        if ($request->wantsJson()) {
            $post->load(['user:id,name,username,avatar,city']);

            return response()->json([
                ...$post->toArray(),
                'reactions' => PostReaction::summaryFor($post, auth()->id()),
                'poll' => $this->pollSummary($post),
            ], 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Post published.')]);

        return back();
    }

    public function update(PostStoreRequest $request, Post $post): RedirectResponse
    {
        abort_unless($post->user_id === auth()->id(), 403);

        $validated = $request->validated();

        $pollOptions = $validated['poll']['options'] ?? null;
        $keptImages = $validated['existing_images'] ?? [];
        $syncImages = $request->boolean('sync_images');
        unset($validated['poll'], $validated['images'], $validated['existing_images'], $validated['sync_images']);

        $currentImages = PostImages::listFor($post->images, $post->image);
        $images = $currentImages;

        if ($syncImages || PostImages::uploadedFiles($request)) {
            // On ne garde que des photos qui appartiennent vraiment à ce
            // post, dans l'ordre où l'auteur les a laissées.
            $kept = $syncImages
                ? array_values(array_filter($keptImages, fn ($path) => in_array($path, $currentImages, true)))
                : $currentImages;

            PostImages::ensureWithinLimit(count($kept) + count(PostImages::uploadedFiles($request)));

            $images = [...$kept, ...PostImages::storeUploaded($request, 'posts')];
            $validated = [...$validated, ...PostImages::attributes($images)];
        }

        if (! $images && ! $pollOptions && ! $post->poll) {
            $validated = [...$validated, ...$this->resolveLinkPreview($validated['content'] ?? null)];
        }

        $post->update($validated);

        if ($pollOptions) {
            $this->syncPoll($post, $pollOptions);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Post updated.')]);

        return back();
    }

    public function destroy(Post $post): RedirectResponse
    {
        abort_unless($post->user_id === auth()->id(), 403);

        $post->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Post deleted.')]);

        return back();
    }

    /**
     * @param  array<int, string>  $options
     */
    private function createPoll(Post $post, array $options): void
    {
        $poll = $post->poll()->create();

        foreach (array_values($options) as $position => $label) {
            $poll->options()->create(['label' => $label, 'position' => $position]);
        }
    }

    /**
     * Met à jour les options d'un sondage existant (ou en crée un si le
     * post n'en avait pas encore). Les options existantes sont ré-utilisées
     * par position pour garder leurs votes ; les positions en trop sont
     * supprimées (ce qui supprime leurs votes en cascade) et les nouvelles
     * positions sont créées.
     *
     * @param  array<int, string>  $options
     */
    private function syncPoll(Post $post, array $options): void
    {
        $poll = $post->poll ?? $post->poll()->create();

        $existing = $poll->options()->orderBy('position')->get()->values();
        $options = array_values($options);

        foreach ($options as $position => $label) {
            $existingOption = $existing->get($position);

            if ($existingOption) {
                $existingOption->update(['label' => $label]);
            } else {
                $poll->options()->create(['label' => $label, 'position' => $position]);
            }
        }

        $poll->options()->where('position', '>=', count($options))->delete();
    }

    /**
     * @return array{id: int, options: array<int, array{id: int, label: string, votes: int}>, myOptionId: int|null, totalVotes: int}|null
     */
    private function pollSummary(Post $post): ?array
    {
        if (! $post->poll) {
            return null;
        }

        return [
            'id' => $post->poll->id,
            ...Poll::summaryFor($post->poll, auth()->id()),
        ];
    }

    /**
     * Si le contenu contient une URL, va chercher son aperçu (titre,
     * description, image). Sinon, retourne les 4 champs à null pour
     * effacer un éventuel ancien aperçu si le lien a été retiré.
     *
     * @return array{link_url: ?string, link_title: ?string, link_description: ?string, link_image: ?string}
     */
    private function resolveLinkPreview(?string $content): array
    {
        $empty = [
            'link_url' => null,
            'link_title' => null,
            'link_description' => null,
            'link_image' => null,
        ];

        $url = LinkPreviewService::extractFirstUrl($content);

        if (! $url) {
            return $empty;
        }

        $preview = LinkPreviewService::fetch($url);

        if (! $preview) {
            return $empty;
        }

        return [
            'link_url' => $preview['url'],
            'link_title' => $preview['title'],
            'link_description' => $preview['description'],
            'link_image' => $preview['image'],
        ];
    }

    /**
     * Âge du post en heures, en SQL propre à chaque base. L'heure actuelle
     * est passée en paramètre (?) depuis PHP pour rester dans le même fuseau
     * que les dates enregistrées par Laravel.
     */
    private function postAgeInHoursSql(): string
    {
        return match (Post::query()->getConnection()->getDriverName()) {
            'pgsql' => 'EXTRACT(EPOCH FROM (CAST(? AS timestamp) - posts.created_at)) / 3600',
            'mysql', 'mariadb' => 'TIMESTAMPDIFF(SECOND, posts.created_at, ?) / 3600',
            default => '((julianday(?) - julianday(posts.created_at)) * 24)',
        };
    }
}
