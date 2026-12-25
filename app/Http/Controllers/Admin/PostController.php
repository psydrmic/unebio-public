<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(): Response
    {
        $posts = Post::with('user:id,name,username,avatar')
            ->withCount('comments')
            ->latest()
            ->paginate(20)
            ->through(fn (Post $post) => [
                'id' => $post->id,
                'content' => $post->content,
                'imageUrl' => $post->image ? asset('storage/'.$post->image) : null,
                'city' => $post->city,
                'commentsCount' => $post->comments_count,
                'createdAt' => $post->created_at->format('d M Y, H:i'),
                'author' => $post->user ? [
                    'id' => $post->user->id,
                    'name' => $post->user->name,
                    'username' => $post->user->username,
                    'avatarUrl' => $post->user->avatarUrl(),
                ] : null,
            ]);

        return Inertia::render('admin/posts/index', [
            'posts' => $posts,
        ]);
    }

    public function destroy(Post $post): RedirectResponse
    {
        $post->delete();

        return back();
    }
}
