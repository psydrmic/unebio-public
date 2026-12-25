<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GroupPost;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GroupPostController extends Controller
{
    public function index(): Response
    {
        $posts = GroupPost::with(['user:id,name,username,avatar', 'group:id,name,slug'])
            ->withCount('comments')
            ->latest()
            ->paginate(20)
            ->through(fn (GroupPost $p) => [
                'id' => $p->id,
                'content' => $p->content,
                'imageUrl' => $p->image ? asset('storage/'.$p->image) : null,
                'commentsCount' => $p->comments_count,
                'createdAt' => $p->created_at->format('d M Y, H:i'),
                'group' => $p->group ? [
                    'id' => $p->group->id,
                    'slug' => $p->group->slug,
                    'name' => $p->group->name,
                ] : null,
                'author' => $p->user ? [
                    'id' => $p->user->id,
                    'name' => $p->user->name,
                    'username' => $p->user->username,
                ] : null,
            ]);

        return Inertia::render('admin/group-posts/index', [
            'posts' => $posts,
        ]);
    }

    public function destroy(GroupPost $groupPost): RedirectResponse
    {
        $groupPost->delete();

        return back();
    }
}
