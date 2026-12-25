<?php

namespace App\Http\Controllers;

use App\Models\ClassifiedAd;
use App\Support\CanadaCities;
use App\Support\ClassifiedAdCategories;
use App\Support\ClassifiedAdPriceTypes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class ClassifiedAdsController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $adsByCategory = ClassifiedAd::with('user:id,name,username,avatar')
            ->where(function ($query) {
                $query->whereNull('settled_at')
                    ->orWhere('settled_at', '>=', now()->subDays(30));
            })
            ->latest()
            ->get()
            ->groupBy('category');

        $categories = collect(ClassifiedAdCategories::labels())
            ->map(function (string $label, string $key) use ($adsByCategory): array {
                return [
                    'key' => $key,
                    'label' => $label,
                    'ads' => ($adsByCategory->get($key) ?? collect())
                        ->map(fn (ClassifiedAd $ad) => [
                            'id' => $ad->id,
                            'title' => $ad->title,
                            'isSettled' => $ad->isSettled(),
                            'priceLabel' => $ad->isSettled() ? null : $ad->priceLabel(),
                            'description' => $ad->isSettled() ? null : $ad->description,
                            'photoUrls' => $ad->photoUrls(),
                            'city' => $ad->city,
                            'phone' => $ad->isSettled() ? null : $ad->phone,
                            'email' => $ad->isSettled() ? null : $ad->email,
                            'createdAt' => $ad->created_at->diffForHumans(),
                            'author' => [
                                'id' => $ad->user->id,
                                'name' => $ad->user->name,
                                'username' => $ad->user->username,
                                'avatarUrl' => $ad->user->avatarUrl(),
                            ],
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();

        if ($request->wantsJson()) {
            return response()->json(['categories' => $categories]);
        }

        return Inertia::render('classified-ads', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|in:'.implode(',', ClassifiedAdCategories::keys()),
            'price_type' => 'nullable|in:'.implode(',', ClassifiedAdPriceTypes::keys()),
            'price_amount' => 'nullable|numeric|min:0',
            'price_other' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'city' => 'nullable|string|in:'.implode(',', CanadaCities::list()),
            'phone' => 'nullable|string|max:30',
            'email' => 'nullable|email|max:255',
            'photos' => 'nullable|array|max:5',
            'photos.*' => 'image|max:2048',
        ]);

        $photoPaths = [];
        foreach ($request->file('photos', []) as $photo) {
            $photoPaths[] = $photo->store('classified-ads', 'public');
        }

        $ad = $request->user()->classifiedAds()->create([
            ...Arr::except($validated, 'photos'),
            'photos' => $photoPaths,
        ]);

        $request->user()->gainMana();

        if ($request->wantsJson()) {
            return response()->json($this->presentAd($ad->load('user:id,name,username,avatar')), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Ad published.')]);

        return back();
    }

    /**
     * Marque une annonce comme conclue au lieu de la supprimer : elle reste
     * visible 30 jours de plus, mais floutée et sans les détails de contact.
     */
    public function settle(Request $request, ClassifiedAd $classifiedAd): RedirectResponse|JsonResponse
    {
        abort_unless($classifiedAd->user_id === auth()->id(), 403);

        $classifiedAd->update(['settled_at' => now()]);

        if ($request->wantsJson()) {
            return response()->json($this->presentAd($classifiedAd->load('user:id,name,username,avatar')));
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Ad marked as settled.')]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function presentAd(ClassifiedAd $ad): array
    {
        return [
            'id' => $ad->id,
            'title' => $ad->title,
            'category' => $ad->category,
            'isSettled' => $ad->isSettled(),
            'priceLabel' => $ad->isSettled() ? null : $ad->priceLabel(),
            'description' => $ad->isSettled() ? null : $ad->description,
            'photoUrls' => $ad->photoUrls(),
            'city' => $ad->city,
            'phone' => $ad->isSettled() ? null : $ad->phone,
            'email' => $ad->isSettled() ? null : $ad->email,
            'createdAt' => $ad->created_at->diffForHumans(),
            'author' => [
                'id' => $ad->user->id,
                'name' => $ad->user->name,
                'username' => $ad->user->username,
                'avatarUrl' => $ad->user->avatarUrl(),
            ],
        ];
    }
}
