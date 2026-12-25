<?php

namespace App\Http\Controllers;

use App\Models\Group;
use App\Models\GroupPostReaction;
use App\Services\ImageCompressor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GroupController extends Controller
{
    /**
     * Formulaire de création, avec la liste des groupes existants
     * en dessous pour permettre de les découvrir et de les suivre.
     */
    public function create(Request $request): Response
    {
        $groups = Group::withCount('followers')
            ->latest()
            ->get()
            ->map(fn (Group $g) => $this->summarize($g, $request->user()->id));

        return Inertia::render('groups/create', [
            'groups' => $groups,
        ]);
    }

    /**
     * Version JSON de create() sans le rendu du formulaire, pour le client
     * mobile natif (voir routes/api.php).
     */
    public function index(Request $request): JsonResponse
    {
        $groups = Group::withCount('followers')
            ->latest()
            ->get()
            ->map(fn (Group $g) => $this->summarize($g, $request->user()->id));

        return response()->json($groups);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'opening_hours' => 'nullable|string|max:255',
            'avatar' => 'nullable|image|max:10240',
            'cover_photo' => 'nullable|image|max:10240',
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'groups/avatars');
        }

        if ($request->hasFile('cover_photo')) {
            $validated['cover_photo'] = ImageCompressor::store($request->file('cover_photo'), 'groups/covers');
        }

        $validated['slug'] = Group::generateUniqueSlug($validated['name']);

        $group = $request->user()->groups()->create($validated);

        if ($request->wantsJson()) {
            return response()->json($this->summarize($group, $request->user()->id), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Group created.')]);

        return to_route('groups.show', $group);
    }

    /**
     * Page publique du groupe : consultable sans compte (infos + publications
     * en lecture seule), pour être indexable par les moteurs de recherche.
     * Les actions (suivre, publier, modifier) restent réservées aux membres
     * connectés via les routes dédiées, protégées par le middleware auth.
     */
    public function show(Request $request, Group $group): Response|JsonResponse
    {
        $userId = $request->user()?->id;

        // On ne compte pas les visites du propriétaire sur sa propre page.
        if ($group->user_id !== $userId) {
            $group->incrementViews();
        }

        $posts = $group->posts()
            ->with(['user:id,name,username,avatar', 'reactions'])
            ->withCount('comments')
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($p) => [
                ...$p->toArray(),
                'reactions' => GroupPostReaction::summaryFor($p, $userId),
            ]);

        if ($request->wantsJson()) {
            return response()->json([
                'group' => $this->summarize($group->loadCount('followers'), $userId),
                'posts' => $posts,
            ]);
        }

        return Inertia::render('groups/show', [
            'group' => $this->summarize($group->loadCount('followers'), $userId),
            'posts' => $posts,
            'isOwner' => $group->user_id === $userId,
        ]);
    }

    public function edit(Request $request, Group $group): Response
    {
        abort_unless($group->user_id === $request->user()->id, 403);

        return Inertia::render('groups/edit', [
            'group' => $this->summarize($group, $request->user()->id),
        ]);
    }

    public function update(Request $request, Group $group): RedirectResponse
    {
        abort_unless($group->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'opening_hours' => 'nullable|string|max:255',
            'avatar' => 'nullable|image|max:10240',
            'cover_photo' => 'nullable|image|max:10240',
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'groups/avatars');
        } else {
            unset($validated['avatar']);
        }

        if ($request->hasFile('cover_photo')) {
            $validated['cover_photo'] = ImageCompressor::store($request->file('cover_photo'), 'groups/covers');
        } else {
            unset($validated['cover_photo']);
        }

        $group->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Group updated.')]);

        return to_route('groups.show', $group);
    }

    public function destroy(Request $request, Group $group): RedirectResponse
    {
        abort_unless($group->user_id === $request->user()->id, 403);

        $group->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Group deleted.')]);

        return to_route('groups.create');
    }

    /**
     * @return array<string, mixed>
     */
    private function summarize(Group $group, ?int $userId): array
    {
        return [
            'id' => $group->id,
            'slug' => $group->slug,
            'name' => $group->name,
            'description' => $group->description,
            'address' => $group->address,
            'city' => $group->city,
            'phone' => $group->phone,
            'website' => $group->website,
            'openingHours' => $group->opening_hours,
            'avatarUrl' => $group->avatarUrl(),
            'coverPhotoUrl' => $group->coverPhotoUrl(),
            'viewsCount' => $group->views_count,
            'followersCount' => $group->followers_count ?? $group->followers()->count(),
            'isFollowing' => $group->isFollowedBy($userId),
            'isOwner' => $group->user_id === $userId,
            'ownerId' => $group->user_id,
        ];
    }
}
