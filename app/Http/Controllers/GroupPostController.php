<?php

namespace App\Http\Controllers;

use App\Models\Group;
use App\Models\GroupPost;
use App\Models\GroupPostReaction;
use App\Services\LinkPreviewService;
use App\Support\FeedPage;
use App\Support\PostImages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GroupPostController extends Controller
{
    /**
     * Feed groupe : les publications des groupes suivis par l'utilisateur,
     * complètement séparé du Feed Bio.
     */
    public function feed(Request $request): Response|JsonResponse
    {
        $followedGroupIds = $request->user()->followedGroups()->pluck('groups.id');

        $query = GroupPost::whereIn('group_id', $followedGroupIds)
            ->with(['user:id,name,username,avatar', 'group:id,name,slug,avatar', 'reactions'])
            ->withCount('comments')
            ->latest();

        $posts = FeedPage::paginate($query, $request, fn (GroupPost $p) => [
            ...$p->toArray(),
            'group' => [
                'id' => $p->group->id,
                'slug' => $p->group->slug,
                'name' => $p->group->name,
                'avatarUrl' => $p->group->avatarUrl(),
            ],
            'reactions' => GroupPostReaction::summaryFor($p, $request->user()->id),
        ]);

        if ($request->wantsJson()) {
            return response()->json($posts);
        }

        return Inertia::render('group-feed', [
            'posts' => $posts,
            'hasFollowedGroups' => $followedGroupIds->isNotEmpty(),
        ]);
    }

    public function store(Request $request, Group $group): RedirectResponse|JsonResponse
    {
        abort_unless($group->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'content' => 'nullable|string|max:10000|required_without_all:image,images',
            ...PostImages::rules(),
        ]);
        unset($validated['images']);

        PostImages::ensureWithinLimit(count(PostImages::uploadedFiles($request)));
        $images = PostImages::storeUploaded($request, 'group-posts');
        $validated = [...$validated, ...PostImages::attributes($images)];

        if (! $images) {
            $url = LinkPreviewService::extractFirstUrl($validated['content'] ?? null);

            if ($url && ($preview = LinkPreviewService::fetch($url))) {
                $validated['link_url'] = $preview['url'];
                $validated['link_title'] = $preview['title'];
                $validated['link_description'] = $preview['description'];
                $validated['link_image'] = $preview['image'];
            }
        }

        $post = $group->posts()->create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        if ($request->wantsJson()) {
            $post->load(['user:id,name,username,avatar', 'group:id,name,slug,avatar']);

            return response()->json([
                ...$post->toArray(),
                'group' => [
                    'id' => $post->group->id,
                    'slug' => $post->group->slug,
                    'name' => $post->group->name,
                    'avatarUrl' => $post->group->avatarUrl(),
                ],
                'reactions' => GroupPostReaction::summaryFor($post, $request->user()->id),
            ], 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Post published.')]);

        return back();
    }

    public function destroy(Request $request, GroupPost $groupPost): RedirectResponse
    {
        abort_unless($groupPost->group->user_id === $request->user()->id, 403);

        $groupPost->delete();

        return back();
    }
}
