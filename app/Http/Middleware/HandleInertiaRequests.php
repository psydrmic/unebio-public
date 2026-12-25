<?php

namespace App\Http\Middleware;

use App\Models\BioView;
use App\Models\Conversation;
use App\Models\ConversationUser;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $user?->recordActivity();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'locale' => app()->getLocale(),
            'publicUrl' => config('app.public_url'),
            'canonicalUrl' => rtrim(config('app.public_url'), '/').'/'.ltrim($request->path(), '/'),
            'auth' => [
                'user' => $user,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'relationsCount' => $user ? $user->conversations()->count() : 0,
            'unreadMessagesCount' => $user ? $this->countUnreadMessages($user) : 0,
            'postsCount' => $user ? $user->posts()->count() : 0,
            'discoveriesCount' => $user ? $user->discoveries()->count() : 0,
            'classifiedAdsCount' => $user ? $user->classifiedAds()->count() : 0,
            'recentBioViews' => $user ? $this->recentBioViews($user) : [],
            'healthPoints' => $user ? $user->displayedHealthPoints() : null,
            'manaPoints' => $user ? $user->mana_points : null,
            'vapidPublicKey' => config('webpush.vapid.public_key'),
        ];
    }

    /**
     * @return array<int, array{id: int, name: string, username: string, avatarUrl: string|null, pinned: bool}>
     */
    private function recentBioViews(User $user): array
    {
        $pinned = BioView::where('viewer_id', $user->id)
            ->where('pinned', true)
            ->with('viewedUser:id,name,username,avatar')
            ->latest('viewed_at')
            ->get();

        $recent = BioView::where('viewer_id', $user->id)
            ->where('pinned', false)
            ->with('viewedUser:id,name,username,avatar')
            ->latest('viewed_at')
            ->limit(max(0, 5 - $pinned->count()))
            ->get();

        return $pinned->concat($recent)
            ->filter(fn (BioView $view) => $view->viewedUser !== null)
            ->map(fn (BioView $view) => [
                'id' => $view->viewedUser->id,
                'name' => $view->viewedUser->name,
                'username' => $view->viewedUser->username,
                'avatarUrl' => $view->viewedUser->avatarUrl(),
                'pinned' => $view->pinned,
            ])
            ->values()
            ->all();
    }

    /**
     * Compte, tous fils confondus, les messages envoyés par l'autre personne
     * après la dernière lecture de l'utilisateur connecté. Les conversations
     * mises de côté ("indésirable") sont ignorées : on ne veut ni badge ni
     * notification pour une personne qu'on a choisi d'oublier.
     */
    private function countUnreadMessages(User $user): int
    {
        return $user->conversations()
            ->get()
            ->sum(function (Conversation $conversation) use ($user) {
                /** @var ConversationUser|null $pivot */
                $pivot = $conversation->getRelationValue('pivot');

                if ($pivot?->status === 'undesirable') {
                    return 0;
                }

                $lastReadAt = $pivot?->last_read_at;

                return $conversation->messages()
                    ->where('user_id', '!=', $user->id)
                    ->when($lastReadAt, fn ($query) => $query->where('created_at', '>', $lastReadAt))
                    ->count();
            });
    }
}
