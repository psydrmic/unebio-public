<?php

namespace App\Http\Controllers;

use App\Models\ClassifiedAd;
use App\Models\Discovery;
use App\Models\Post;
use App\Models\User;
use App\Support\CanadaCities;
use App\Support\MemberBadges;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    private const MAX_RESULTS_PER_SECTION = 20;

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'q' => 'nullable|string|max:255',
            'city' => 'nullable|string|in:'.implode(',', CanadaCities::list()),
        ]);

        $query = trim((string) ($validated['q'] ?? ''));
        $city = $validated['city'] ?? null;
        $hasFilters = $query !== '' || $city !== null;

        return Inertia::render('search', [
            'query' => $query,
            'city' => $city,
            'results' => $hasFilters ? [
                'members' => $this->searchMembers($query, $city),
                'classifiedAds' => $this->searchClassifiedAds($query, $city),
                'discoveries' => $this->searchDiscoveries($query),
                'villageNews' => $this->searchVillageNews($query, $city),
            ] : null,
        ]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function searchMembers(string $query, ?string $city): array
    {
        return User::query()
            ->where('id', '!=', auth()->id())
            ->whereNotNull('username')
            ->when($query !== '', fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('name', "%{$query}%")
                ->orWhereLike('username', "%{$query}%")))
            ->when($city !== null, fn ($q) => $q->where('city', $city))
            ->orderBy('name')
            ->limit(self::MAX_RESULTS_PER_SECTION)
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'city' => $user->city,
                'avatarUrl' => $user->avatarUrl(),
                'badge' => MemberBadges::forUser($user),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function searchClassifiedAds(string $query, ?string $city): array
    {
        return ClassifiedAd::query()
            ->whereNull('settled_at')
            ->when($query !== '', fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('title', "%{$query}%")
                ->orWhereLike('description', "%{$query}%")))
            ->when($city !== null, fn ($q) => $q->where('city', $city))
            ->with('user:id,name,username,avatar')
            ->latest()
            ->limit(self::MAX_RESULTS_PER_SECTION)
            ->get()
            ->map(fn (ClassifiedAd $ad) => [
                'id' => $ad->id,
                'title' => $ad->title,
                'city' => $ad->city,
                'priceLabel' => $ad->priceLabel(),
                'photoUrl' => $ad->photoUrls()[0] ?? null,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function searchDiscoveries(string $query): array
    {
        return Discovery::query()
            ->when($query !== '', fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('title', "%{$query}%")
                ->orWhereLike('description', "%{$query}%")))
            ->with('user:id,name,username,avatar')
            ->latest()
            ->limit(self::MAX_RESULTS_PER_SECTION)
            ->get()
            ->map(fn (Discovery $discovery) => [
                'id' => $discovery->id,
                'title' => $discovery->title,
                'category' => $discovery->category,
                'imageUrl' => $discovery->imageUrl(),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function searchVillageNews(string $query, ?string $city): array
    {
        return Post::query()
            ->whereNotNull('city')
            ->when($query !== '', fn ($q) => $q->whereLike('content', "%{$query}%"))
            ->when($city !== null, fn ($q) => $q->where('city', $city))
            ->with('user:id,name,username,avatar')
            ->latest()
            ->limit(self::MAX_RESULTS_PER_SECTION)
            ->get()
            ->map(fn (Post $post) => [
                'id' => $post->id,
                'content' => $post->content,
                'city' => $post->city,
                'author' => [
                    'name' => $post->user->name,
                    'username' => $post->user->username,
                ],
            ])
            ->all();
    }
}
