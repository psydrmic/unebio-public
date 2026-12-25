<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Support\CanadaCities;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $counts = Event::where('starts_at', '>=', now())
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

        return Inertia::render('events', [
            'cities' => $cities,
            'myCity' => auth()->user()->city,
        ]);
    }

    public function show(Request $request, string $city): Response|JsonResponse
    {
        abort_unless(in_array($city, CanadaCities::list(), true), 404);

        $events = Event::where('city', $city)
            ->where('starts_at', '>=', now()->startOfDay())
            ->with([
                'user:id,name,username,avatar',
                'rsvps.user:id,name,username,avatar',
            ])
            ->orderBy('starts_at')
            ->get()
            ->map(fn (Event $event) => $this->presentEvent($event));

        if ($request->wantsJson()) {
            return response()->json(['city' => $city, 'events' => $events]);
        }

        return Inertia::render('events-city', [
            'city' => $city,
            'events' => $events,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:5000',
            'city' => 'required|string|in:'.implode(',', CanadaCities::list()),
            'location' => 'nullable|string|max:255',
            'starts_at' => 'required|date|after:now',
            'ends_at' => 'nullable|date|after:starts_at',
        ]);

        $event = $request->user()->events()->create($validated);
        $event->rsvps()->create(['user_id' => $request->user()->id, 'status' => 'going']);

        $request->user()->gainMana();

        if ($request->wantsJson()) {
            return response()->json($this->presentEvent($event->load([
                'user:id,name,username,avatar',
                'rsvps.user:id,name,username,avatar',
            ])), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Event published.')]);

        return to_route('events.show', $validated['city']);
    }

    public function rsvp(Request $request, Event $event): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:going,interested',
        ]);

        $existing = $event->rsvps()->where('user_id', $request->user()->id)->first();

        if ($existing && $existing->status === $validated['status']) {
            $existing->delete();
        } else {
            $event->rsvps()->updateOrCreate(
                ['user_id' => $request->user()->id],
                ['status' => $validated['status']],
            );
        }

        if ($request->wantsJson()) {
            return response()->json($this->presentEvent($event->load([
                'user:id,name,username,avatar',
                'rsvps.user:id,name,username,avatar',
            ])));
        }

        return back();
    }

    public function destroy(Request $request, Event $event): RedirectResponse|JsonResponse
    {
        abort_unless($event->user_id === $request->user()->id, 403);

        $event->delete();

        if ($request->wantsJson()) {
            return response()->json(['ok' => true]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Event canceled.')]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function presentEvent(Event $event): array
    {
        $userId = auth()->id();
        $going = $event->rsvps->where('status', 'going');
        $interested = $event->rsvps->where('status', 'interested');

        return [
            'id' => $event->id,
            'title' => $event->title,
            'description' => $event->description,
            'city' => $event->city,
            'location' => $event->location,
            'startsAt' => $event->starts_at->toIso8601String(),
            'endsAt' => $event->ends_at?->toIso8601String(),
            'organizer' => [
                'id' => $event->user->id,
                'name' => $event->user->name,
                'username' => $event->user->username,
                'avatarUrl' => $event->user->avatarUrl(),
            ],
            'isOwner' => $event->user_id === $userId,
            'goingCount' => $going->count(),
            'interestedCount' => $interested->count(),
            'attendees' => $going->take(8)->map(fn ($rsvp) => [
                'id' => $rsvp->user->id,
                'name' => $rsvp->user->name,
                'username' => $rsvp->user->username,
                'avatarUrl' => $rsvp->user->avatarUrl(),
            ])->values()->all(),
            'myStatus' => $event->rsvps->firstWhere('user_id', $userId)?->status,
        ];
    }
}
