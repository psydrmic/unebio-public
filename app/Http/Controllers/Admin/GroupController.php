<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Group;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GroupController extends Controller
{
    public function index(): Response
    {
        $groups = Group::with('owner:id,name,username')
            ->withCount(['posts', 'followers'])
            ->latest()
            ->paginate(20)
            ->through(fn (Group $g) => [
                'id' => $g->id,
                'slug' => $g->slug,
                'name' => $g->name,
                'city' => $g->city,
                'postsCount' => $g->posts_count,
                'followersCount' => $g->followers_count,
                'viewsCount' => $g->views_count,
                'createdAt' => $g->created_at->format('d M Y'),
                'owner' => $g->owner ? [
                    'id' => $g->owner->id,
                    'name' => $g->owner->name,
                    'username' => $g->owner->username,
                ] : null,
            ]);

        return Inertia::render('admin/groups/index', [
            'groups' => $groups,
        ]);
    }

    public function destroy(Group $group): RedirectResponse
    {
        $group->delete();

        return back();
    }
}
