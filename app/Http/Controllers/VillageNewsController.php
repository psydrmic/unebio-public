<?php

namespace App\Http\Controllers;

use App\Models\Poll;
use App\Models\Post;
use App\Models\PostReaction;
use App\Services\ImageCompressor;
use App\Support\CanadaCities;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VillageNewsController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $counts = Post::whereNotNull('city')
            ->select('city', DB::raw('count(*) as count'))
            ->groupBy('city')
            ->pluck('count', 'city');

        $cities = $counts
            ->map(fn ($count, string $city) => [
                'name' => $city,
                'count' => (int) $count,
            ])
            ->values()
            ->sortByDesc('count')
            ->values()
            ->all();

        if ($request->wantsJson()) {
            return response()->json($cities);
        }

        return Inertia::render('village-news', [
            'cities' => $cities,
            'myCity' => auth()->user()->city,
        ]);
    }

    public function show(Request $request, string $city): Response|JsonResponse
    {
        abort_unless(in_array($city, CanadaCities::list(), true), 404);

        $posts = Post::where('city', $city)
            ->with([
                'user:id,name,username,avatar,city',
                'comments.user:id,name,username,avatar',
                'reactions',
                'poll.options',
                'poll.votes',
            ])
            ->latest()
            ->get()
            ->map(fn (Post $post) => [
                ...$post->toArray(),
                'reactions' => PostReaction::summaryFor($post, auth()->id()),
                'poll' => $post->poll ? [
                    'id' => $post->poll->id,
                    ...Poll::summaryFor($post->poll, auth()->id()),
                ] : null,
            ]);

        if ($request->wantsJson()) {
            return response()->json(['city' => $city, 'posts' => $posts]);
        }

        return Inertia::render('village-news-city', [
            'city' => $city,
            'posts' => $posts,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'content' => 'nullable|string|max:2000',
            'image' => 'nullable|image|max:10240',
            'city' => 'required|string|in:'.implode(',', CanadaCities::list()),
        ]);

        abort_if(empty($validated['content']) && ! $request->hasFile('image'), 422, __('messages.village_news.empty_post'));

        if ($request->hasFile('image')) {
            $validated['image'] = ImageCompressor::store($request->file('image'), 'village-news');
        }

        $post = $request->user()->posts()->create($validated);

        $request->user()->gainMana();

        if ($request->wantsJson()) {
            $post->load(['user:id,name,username,avatar,city']);

            return response()->json([
                ...$post->toArray(),
                'reactions' => PostReaction::summaryFor($post, auth()->id()),
                'poll' => null,
            ], 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Village news published.')]);

        return to_route('village-news.show', $validated['city']);
    }
}
