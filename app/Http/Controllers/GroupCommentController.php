<?php

namespace App\Http\Controllers;

use App\Events\NotificationCreated;
use App\Models\GroupComment;
use App\Models\GroupPost;
use App\Models\User;
use App\Notifications\NewGroupCommentNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\Notification;

class GroupCommentController extends Controller
{
    public function store(Request $request, GroupPost $groupPost): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'content' => 'required|string|max:2000',
            'parent_id' => 'nullable|exists:group_comments,id',
        ]);

        $comment = $groupPost->comments()->create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        $this->notifyAboutComment($comment, $request->user()->id);

        // Pas de reload de page complet : ça perdrait les publications déjà
        // chargées par le défilement infini du feed groupe.
        if ($request->wantsJson()) {
            return response()->json($comment->load('user:id,name,username'));
        }

        return back();
    }

    private function notifyAboutComment(GroupComment $comment, int $authorId): void
    {
        // Réponse à un commentaire : on notifie l'auteur du commentaire
        // parent (sauf si on se répond à soi-même).
        if ($comment->parent_id) {
            $parent = $comment->parent;

            if ($parent && $parent->user_id !== $authorId) {
                $this->send($parent->user_id, new NewGroupCommentNotification($comment, isReply: true));
            }

            return;
        }

        // Commentaire de premier niveau : on notifie le propriétaire du
        // groupe (auteur de la publication), sauf s'il commente lui-même.
        $groupOwnerId = $comment->groupPost->group->user_id;

        if ($groupOwnerId !== $authorId) {
            $this->send($groupOwnerId, new NewGroupCommentNotification($comment, isReply: false));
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
