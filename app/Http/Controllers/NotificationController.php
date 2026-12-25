<?php

namespace App\Http\Controllers;

use App\Support\FeedPage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * Widget cloche de la sidebar : toujours les 15 dernières, en JSON.
     */
    public function index(Request $request): JsonResponse
    {
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (DatabaseNotification $n) => $this->transform($n));

        return response()->json([
            'notifications' => $notifications,
            'unreadCount' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    /**
     * Page complète, à défilement infini : tout l'historique des
     * notifications (messages, commentaires, réponses...), pas juste les
     * 15 dernières.
     */
    public function page(Request $request): Response|JsonResponse
    {
        $query = $request->user()->notifications()->latest();

        $notifications = FeedPage::paginate(
            $query,
            $request,
            fn (DatabaseNotification $n) => $this->transform($n),
            defaultLimit: 20,
        );

        if ($request->wantsJson()) {
            return response()->json($notifications);
        }

        return Inertia::render('notifications-index', [
            'notifications' => $notifications,
            'unreadCount' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function markAsRead(Request $request, string $id): RedirectResponse|JsonResponse
    {
        $request->user()->notifications()->where('id', $id)->update(['read_at' => now()]);

        if ($request->wantsJson()) {
            return response()->json(['ok' => true]);
        }

        return back();
    }

    public function markAllAsRead(Request $request): RedirectResponse|JsonResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        if ($request->wantsJson()) {
            return response()->json(['ok' => true]);
        }

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function transform(DatabaseNotification $n): array
    {
        return [
            'id' => $n->id,
            'type' => $n->data['type'] ?? null,
            'title' => $n->data['title'] ?? null,
            'body' => $n->data['body'] ?? null,
            'link' => $n->data['link'] ?? null,
            'avatarUrl' => $n->data['avatarUrl'] ?? null,
            'readAt' => $n->read_at,
            'createdAt' => $n->created_at->diffForHumans(),
        ];
    }
}
