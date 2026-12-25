<?php

namespace App\Http\Controllers;

use App\Events\CommentPosted;
use App\Events\NotificationCreated;
use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use App\Notifications\NewCommentNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\Notification;

class CommentController extends Controller
{
    public function store(Request $request, Post $post): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'content' => 'required|string|max:1000',
            'parent_id' => 'nullable|integer|exists:comments,id',
        ]);

        $parent = null;

        if (! empty($validated['parent_id'])) {
            $parent = Comment::find((int) $validated['parent_id']);
            abort_unless($parent && $parent->post_id === $post->id, 404);
        }

        $comment = $post->comments()->create([
            'content' => $validated['content'],
            'user_id' => $request->user()->id,
            'parent_id' => $validated['parent_id'] ?? null,
        ]);

        broadcast(new CommentPosted($comment))->toOthers();

        $this->notifyAboutComment($comment, $post, $parent, $request->user()->id);

        // Pas de reload de page complet : ça perdrait les publications déjà
        // chargées par le défilement infini du feed.
        if ($request->wantsJson()) {
            return response()->json($comment->load('user:id,name,username,avatar'));
        }

        return back();
    }

    private function notifyAboutComment(Comment $comment, Post $post, ?Comment $parent, int $authorId): void
    {
        // Réponse à un commentaire : on notifie l'auteur du commentaire
        // parent (sauf si on se répond à soi-même).
        if ($parent) {
            if ($parent->user_id !== $authorId) {
                $this->send($parent->user_id, new NewCommentNotification($comment, isReply: true));
            }

            return;
        }

        // Commentaire de premier niveau : on notifie l'auteur du post,
        // sauf s'il commente lui-même.
        if ($post->user_id !== $authorId) {
            $this->send($post->user_id, new NewCommentNotification($comment, isReply: false));
        }
    }

    private function send(int $userId, Notification $notification): void
    {
        $user = User::find($userId);

        if (! $user) {
            return;
        }

        $user->notify($notification);

        broadcast(new NotificationCreated(
            $userId,
            $user->notifications()->latest()->first()->data,
            $user->unreadNotifications()->count(),
        ));
    }
}
