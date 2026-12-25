<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ClassifiedAd;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ClassifiedAdController extends Controller
{
    public function index(): Response
    {
        $classifiedAds = ClassifiedAd::with('user:id,name,username,avatar')
            ->latest()
            ->paginate(20)
            ->through(fn (ClassifiedAd $ad) => [
                'id' => $ad->id,
                'title' => $ad->title ?? null,
                'description' => $ad->description ?? null,
                'createdAt' => $ad->created_at->format('d M Y, H:i'),
                'author' => $ad->user ? [
                    'id' => $ad->user->id,
                    'name' => $ad->user->name,
                    'username' => $ad->user->username,
                    'avatarUrl' => $ad->user->avatarUrl(),
                ] : null,
            ]);

        return Inertia::render('admin/classified-ads/index', [
            'classifiedAds' => $classifiedAds,
        ]);
    }

    public function destroy(ClassifiedAd $classifiedAd): RedirectResponse
    {
        $classifiedAd->delete();

        return back();
    }
}
