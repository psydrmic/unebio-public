<?php

namespace App\Http\Controllers;

use App\Models\Discovery;
use App\Services\ImageCompressor;
use App\Support\DiscoveryCategories;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DiscoveriesController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $discoveriesByCategory = Discovery::with('user:id,name,username,avatar')
            ->latest()
            ->get()
            ->groupBy('category');

        $categories = collect(DiscoveryCategories::labels())
            ->map(function (string $label, string $key) use ($discoveriesByCategory): array {
                return [
                    'key' => $key,
                    'label' => $label,
                    'discoveries' => ($discoveriesByCategory->get($key) ?? collect())
                        ->map(fn (Discovery $d) => $this->presentDiscovery($d))
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();

        if ($request->wantsJson()) {
            return response()->json(['categories' => $categories]);
        }

        return Inertia::render('discoveries', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        \Log::info('Discovery store request', $request->all());
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|in:'.implode(',', DiscoveryCategories::keys()),
            'url' => 'nullable|url|max:2048',
            'image' => 'nullable|image|max:10240',
            'location' => 'nullable|string|max:255',
            'scheduled_at' => 'nullable|date',
            'designated' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:5000',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = ImageCompressor::store($request->file('image'), 'discoveries');
        }

        $discovery = $request->user()->discoveries()->create($validated);

        $request->user()->gainMana();

        if ($request->wantsJson()) {
            return response()->json($this->presentDiscovery($discovery->load('user:id,name,username,avatar')), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Discovery published.')]);

        return back();
    }

    public function update(Request $request, Discovery $discovery): RedirectResponse
    {
        abort_unless($discovery->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|in:'.implode(',', DiscoveryCategories::keys()),
            'url' => 'nullable|url|max:2048',
            'image' => 'nullable|image|max:10240',
            'location' => 'nullable|string|max:255',
            'scheduled_at' => 'nullable|date',
            'designated' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:5000',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = ImageCompressor::store($request->file('image'), 'discoveries');
        } else {
            unset($validated['image']);
        }

        \Log::info('Discovery update debug', [
            'discovery_id' => $discovery->id,
            'validated' => $validated,
            'title_before' => $discovery->title,
        ]);

        $discovery->update($validated);
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Discovery updated.')]);

        return back();
    }

    public function destroy(Request $request, Discovery $discovery): RedirectResponse|JsonResponse
    {
        abort_unless($discovery->user_id === $request->user()->id, 403);

        $discovery->delete();

        if ($request->wantsJson()) {
            return response()->json(['ok' => true]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Discovery deleted.')]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function presentDiscovery(Discovery $d): array
    {
        return [
            'id' => $d->id,
            'title' => $d->title,
            'category' => $d->category,
            'url' => $d->url,
            'imageUrl' => $d->imageUrl(),
            'location' => $d->location,
            'scheduledAt' => $d->scheduled_at?->format('d M Y, H:i'),
            'scheduledAtInput' => $d->scheduled_at?->format('Y-m-d\TH:i'),
            'designated' => $d->designated,
            'description' => $d->description,
            'createdAt' => $d->created_at->diffForHumans(),
            'author' => [
                'id' => $d->user->id,
                'name' => $d->user->name,
                'username' => $d->user->username,
                'avatarUrl' => $d->user->avatarUrl(),
            ],
        ];
    }
}
