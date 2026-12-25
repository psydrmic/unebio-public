<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Events\NotificationCreated;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\ConversationUser;
use App\Models\Message;
use App\Models\User;
use App\Notifications\NewMessageNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Version JSON de ConversationController (voir la classe web pour le détail
 * de la logique métier, dupliquée ici volontairement en petit car les
 * réponses Inertia de la version web ne conviennent pas à un client natif).
 */
class ConversationController extends Controller
{
    public function index(): JsonResponse
    {
        $user = Auth::user();

        $conversations = $user->conversations()
            ->with('users')
            ->withCount('messages')
            ->orderByDesc('conversations.updated_at')
            ->get()
            ->map(function (Conversation $conversation) use ($user) {
                $participant = $conversation->users->firstWhere('id', $user->id);
                $other = $conversation->users->firstWhere('id', '!=', $user->id);
                $lastMessage = $conversation->messages()->latest()->first();

                /** @var ConversationUser|null $pivot */
                $pivot = $participant?->getRelationValue('pivot');

                $isUnread = $pivot?->status !== 'undesirable'
                    && $lastMessage
                    && $lastMessage->user_id !== $user->id
                    && (! $pivot?->last_read_at || $lastMessage->created_at->gt($pivot->last_read_at));

                return [
                    'id' => $conversation->id,
                    'status' => $pivot?->status,
                    'isUnread' => $isUnread,
                    'otherUser' => $other ? [
                        'id' => $other->id,
                        'name' => $other->name,
                        'username' => $other->username,
                        'avatarUrl' => $other->avatarUrl(),
                        'isSingle' => $other->is_single,
                    ] : null,
                    'lastMessage' => $lastMessage ? [
                        'content' => $lastMessage->content,
                        'isMine' => $lastMessage->user_id === $user->id,
                        'createdAt' => $lastMessage->created_at->diffForHumans(),
                    ] : null,
                    'updatedAt' => $conversation->updated_at->diffForHumans(),
                ];
            })
            ->values();

        return response()->json(['conversations' => $conversations]);
    }

    public function store(Request $request): JsonResponse
    {
        $authUser = Auth::user();

        $validated = $request->validate([
            'user_id' => 'required|integer|exists:users,id',
        ]);

        $otherId = (int) $validated['user_id'];

        if ($otherId === $authUser->id) {
            throw ValidationException::withMessages([
                'user_id' => __('messages.conversations.cannot_message_self'),
            ]);
        }

        $other = User::findOrFail($otherId);

        $conversation = Conversation::whereHas('users', fn ($q) => $q->where('users.id', $authUser->id))
            ->whereHas('users', fn ($q) => $q->where('users.id', $other->id))
            ->first();

        if (! $conversation) {
            $conversation = Conversation::create();
            $conversation->users()->attach([
                $authUser->id => ['status' => 'active'],
                $other->id => ['status' => 'active'],
            ]);

            $authUser->loseMana(1);
        } else {
            $conversation->users()->updateExistingPivot($authUser->id, ['status' => 'active']);
        }

        return response()->json(['id' => $conversation->id], 201);
    }

    public function show(Conversation $conversation): JsonResponse
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $conversation->load(['users', 'messages.user']);

        $conversation->users()->updateExistingPivot($user->id, ['last_read_at' => now()]);

        $other = $conversation->users->firstWhere('id', '!=', $user->id);
        $pivot = ConversationUser::where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        return response()->json([
            'id' => $conversation->id,
            'status' => $pivot->status,
            'myAvatarUrl' => $user->avatarUrl(),
            'backgroundImageUrl' => $conversation->backgroundImageUrl(),
            'otherUser' => $other ? [
                'id' => $other->id,
                'name' => $other->name,
                'username' => $other->username,
                'avatarUrl' => $other->avatarUrl(),
            ] : null,
            'messages' => $conversation->messages->map(fn (Message $message) => [
                'id' => $message->id,
                'content' => $message->content,
                'isMine' => $message->user_id === $user->id,
                'createdAt' => $message->created_at->diffForHumans(),
            ]),
        ]);
    }

    public function sendMessage(Request $request, Conversation $conversation): JsonResponse
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $validated = $request->validate([
            'content' => 'required|string|max:2000',
        ]);

        $message = $conversation->messages()->create([
            'user_id' => $user->id,
            'content' => $validated['content'],
        ]);

        $conversation->touch();

        broadcast(new MessageSent($message, $conversation->id))->toOthers();

        $recipient = $conversation->users->firstWhere('id', '!=', $user->id);

        if ($recipient && $conversation->statusFor($recipient) !== 'undesirable') {
            $recipient->notify(new NewMessageNotification($message));

            broadcast(new NotificationCreated(
                $recipient->id,
                $recipient->notifications()->latest()->first()->data,
                $recipient->unreadNotifications()->count(),
            ));
        }

        return response()->json([
            'id' => $message->id,
            'content' => $message->content,
            'isMine' => true,
            'createdAt' => $message->created_at->diffForHumans(),
        ], 201);
    }

    public function toggleStatus(Conversation $conversation): JsonResponse
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $pivot = ConversationUser::where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $next = $pivot->status === 'undesirable' ? 'active' : 'undesirable';

        $conversation->users()->updateExistingPivot($user->id, ['status' => $next]);

        return response()->json(['status' => $next]);
    }

    private function authorizeParticipant(Conversation $conversation, int $userId): void
    {
        abort_unless(
            $conversation->users()->where('users.id', $userId)->exists(),
            403
        );
    }
}
