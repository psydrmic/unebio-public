<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Events\NotificationCreated;
use App\Models\Conversation;
use App\Models\ConversationUser;
use App\Models\Message;
use App\Models\User;
use App\Notifications\NewMessageNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ConversationController extends Controller
{
    /**
     * Liste toutes les conversations de l'utilisateur connecté (actives + non désirées).
     */
    public function index(): Response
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

        return Inertia::render('conversations/index', [
            'conversations' => $conversations,
        ]);
    }

    /**
     * Démarre une conversation avec un autre utilisateur (ou récupère celle qui existe déjà),
     * puis redirige vers le fil de discussion.
     */
    public function store(Request $request): RedirectResponse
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
            // Si on écrit à quelqu'un qu'on avait mis de côté, la conversation
            // redevient active pour nous (mais ça ne touche pas l'autre personne).
            $conversation->users()->updateExistingPivot($authUser->id, ['status' => 'active']);
        }

        return redirect()->route('conversations.show', $conversation);
    }

    /**
     * Affiche le fil de discussion d'une conversation.
     */
    public function show(Conversation $conversation): Response
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $conversation->load(['users', 'messages.user']);

        $conversation->users()->updateExistingPivot($user->id, ['last_read_at' => now()]);

        $other = $conversation->users->firstWhere('id', '!=', $user->id);
        $pivot = ConversationUser::where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $status = $pivot->status;

        return Inertia::render('conversations/show', [
            'conversation' => [
                'id' => $conversation->id,
                'status' => $status,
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
            ],
        ]);
    }

    /**
     * Envoie un message dans une conversation.
     */
    public function sendMessage(Request $request, Conversation $conversation): RedirectResponse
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

        // Notifie l'autre participant (pas soi-même), avec mise à jour
        // en temps réel de sa cloche de notifications. Sauf si CE
        // destinataire a mis cette conversation de côté ("indésirable") :
        // dans ce cas il continue de recevoir le message (ce n'est pas un
        // bannissement), mais sans notification ni badge non-lu.
        $recipient = $conversation->users->firstWhere('id', '!=', $user->id);

        if ($recipient && $conversation->statusFor($recipient) !== 'undesirable') {
            $recipient->notify(new NewMessageNotification($message));

            broadcast(new NotificationCreated(
                $recipient->id,
                $recipient->notifications()->latest()->first()->data,
                $recipient->unreadNotifications()->count(),
            ));
        }

        return back();
    }

    /**
     * Bascule le statut de la conversation ENTRE active et non désirée, pour
     * l'utilisateur connecté uniquement. Ce n'est pas un bannissement : l'autre
     * personne n'est pas affectée et peut toujours écrire normalement.
     */
    public function toggleStatus(Conversation $conversation): RedirectResponse
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $pivot = ConversationUser::where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $current = $pivot->status;
        $next = $current === 'undesirable' ? 'active' : 'undesirable';

        $conversation->users()->updateExistingPivot($user->id, ['status' => $next]);

        return back();
    }

    /**
     * Change la photo de fond de la conversation, visible par les 2 participants.
     */
    public function updateBackground(Request $request, Conversation $conversation): RedirectResponse
    {
        $user = Auth::user();

        $this->authorizeParticipant($conversation, $user->id);

        $request->validate([
            'background_image' => 'required|image|max:4096',
        ]);

        $conversation->update([
            'background_image' => $request->file('background_image')->store('conversation-backgrounds', 'public'),
        ]);

        return back();
    }

    private function authorizeParticipant(Conversation $conversation, int $userId): void
    {
        abort_unless(
            $conversation->users()->where('users.id', $userId)->exists(),
            403
        );
    }
}
