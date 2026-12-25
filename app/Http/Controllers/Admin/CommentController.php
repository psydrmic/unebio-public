<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CommentController extends Controller
{
    public function index(): Response
    {
        $comments = Comment::with(['user:id,name,username,avatar', 'post:id,content'])
            ->latest()
            ->paginate(30)
            ->through(fn (Comment $comment) => [
                'id' => $comment->id,
                'content' => $comment->content,
                'createdAt' => $comment->created_at->format('d M Y, H:i'),
                'postId' => $comment->post_id,
                'author' => $comment->user ? [
                    'id' => $comment->user->id,
                    'name' => $comment->user->name,
                    'username' => $comment->user->username,
                    'avatarUrl' => $comment->user->avatarUrl(),
                ] : null,
            ]);

        return Inertia::render('admin/comments/index', [
            'comments' => $comments,
        ]);
    }

    public function destroy(Comment $comment): RedirectResponse
    {
        $comment->delete();

        return back();
    }
}
