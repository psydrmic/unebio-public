<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ConversationController extends Controller
{
    public function index(): Response
    {
        $conversations = Conversation::with('users:id,name,username')
            ->withCount('messages')
            ->latest('updated_at')
            ->paginate(20)
            ->through($this->summarize(...));

        return Inertia::render('admin/conversations/index', [
            'conversations' => $conversations,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function summarize(Conversation $c): array
    {
        return [
            'id' => $c->id,
            'messagesCount' => $c->messages_count,
            'updatedAt' => $c->updated_at->diffForHumans(),
            'participants' => $c->users->map(fn ($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username,
            ]),
        ];
    }

    public function show(Conversation $conversation): Response
    {
        $messages = $conversation->messages()
            ->with('user:id,name,username')
            ->oldest()
            ->paginate(50)
            ->through(fn ($m) => [
                'id' => $m->id,
                'content' => $m->content,
                'createdAt' => $m->created_at->format('d M Y, H:i'),
                'author' => $m->user ? [
                    'id' => $m->user->id,
                    'name' => $m->user->name,
                    'username' => $m->user->username,
                ] : null,
            ]);

        return Inertia::render('admin/conversations/show', [
            'conversation' => [
                'id' => $conversation->id,
                'participants' => $conversation->users->map(fn ($u) => [
                    'id' => $u->id,
                    'name' => $u->name,
                    'username' => $u->username,
                ]),
            ],
            'messages' => $messages,
        ]);
    }

    public function destroy(Conversation $conversation): RedirectResponse
    {
        $conversation->delete();

        return back();
    }
}
