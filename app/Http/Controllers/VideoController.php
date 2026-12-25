<?php

namespace App\Http\Controllers;

use App\Models\Video;
use App\Services\VideoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    private const MONTHLY_LIMIT = 15;

    public function index(Request $request): Response|JsonResponse
    {
        if ($request->wantsJson()) {
            return response()->json([
                'videos' => $this->activeVideos(),
                'monthlyLimit' => self::MONTHLY_LIMIT,
                'remainingThisMonth' => max(0, self::MONTHLY_LIMIT - $this->countThisMonth($request->user()->id)),
            ]);
        }

        return Inertia::render('videos', [
            'videos' => $this->activeVideos(),
            'monthlyLimit' => self::MONTHLY_LIMIT,
            'remainingThisMonth' => max(0, self::MONTHLY_LIMIT - $this->countThisMonth($request->user()->id)),
        ]);
    }

    /**
     * Page plein écran type "Reels" — défilement vertical, lecture
     * automatique. Réutilise les mêmes vidéos que la liste classique.
     */
    public function live(): Response
    {
        return Inertia::render('live', [
            'videos' => $this->activeVideos(),
        ]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function activeVideos(): array
    {
        return Video::with('user:id,name,username,avatar')
            ->where('created_at', '>=', now()->subMonths(2))
            ->latest()
            ->get()
            ->map(fn (Video $v) => $this->presentVideo($v))
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function presentVideo(Video $v): array
    {
        return [
            'id' => $v->id,
            'title' => $v->title,
            'description' => $v->description,
            'url' => $v->url(),
            'thumbnailUrl' => $v->thumbnailUrl(),
            'durationSeconds' => $v->duration_seconds,
            'createdAt' => $v->created_at->diffForHumans(),
            'expiresAt' => $v->expiresAt()->format('d M Y'),
            'author' => [
                'id' => $v->user->id,
                'name' => $v->user->name,
                'username' => $v->user->username,
                'avatarUrl' => $v->user->avatarUrl(),
            ],
        ];
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'video' => 'required|mimes:mp4,mov,webm,avi|max:51200',
        ]);

        if ($this->countThisMonth($request->user()->id) >= self::MONTHLY_LIMIT) {
            throw ValidationException::withMessages([
                'video' => __('messages.videos.monthly_limit_reached', ['limit' => self::MONTHLY_LIMIT]),
            ]);
        }

        try {
            $stored = VideoService::store($request->file('video'), 'videos');
        } catch (\RuntimeException $e) {
            throw ValidationException::withMessages(['video' => $e->getMessage()]);
        }

        $video = $request->user()->videos()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            ...$stored,
        ]);

        if ($request->wantsJson()) {
            return response()->json($this->presentVideo($video->load('user:id,name,username,avatar')), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Video published.')]);

        return back();
    }

    public function update(Request $request, Video $video): RedirectResponse
    {
        abort_unless($video->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'video' => 'nullable|mimes:mp4,mov,webm,avi|max:51200',
        ]);

        $data = [
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
        ];

        if ($request->hasFile('video')) {
            try {
                $stored = VideoService::store($request->file('video'), 'videos');
            } catch (\RuntimeException $e) {
                throw ValidationException::withMessages(['video' => $e->getMessage()]);
            }

            // Nettoie les anciens fichiers avant de les remplacer.
            Storage::disk('public')->delete(array_filter([$video->path, $video->thumbnail]));

            $data = [...$data, ...$stored];
        }

        $video->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Video updated.')]);

        return back();
    }

    public function destroy(Request $request, Video $video): RedirectResponse|JsonResponse
    {
        abort_unless($video->user_id === $request->user()->id, 403);

        Storage::disk('public')->delete(array_filter([$video->path, $video->thumbnail]));
        $video->delete();

        if ($request->wantsJson()) {
            return response()->json(['ok' => true]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Video deleted.')]);

        return back();
    }

    private function countThisMonth(int $userId): int
    {
        return Video::where('user_id', $userId)
            ->where('created_at', '>=', now()->subMonth())
            ->count();
    }
}
