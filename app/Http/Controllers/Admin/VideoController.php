<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    public function index(): Response
    {
        $videos = Video::with('user:id,name,username,avatar')
            ->latest()
            ->paginate(20)
            ->through(fn (Video $v) => [
                'id' => $v->id,
                'title' => $v->title,
                'thumbnailUrl' => $v->thumbnailUrl(),
                'durationSeconds' => $v->duration_seconds,
                'createdAt' => $v->created_at->format('d M Y, H:i'),
                'expiresAt' => $v->expiresAt()->format('d M Y'),
                'author' => $v->user ? [
                    'id' => $v->user->id,
                    'name' => $v->user->name,
                    'username' => $v->user->username,
                ] : null,
            ]);

        return Inertia::render('admin/videos/index', [
            'videos' => $videos,
        ]);
    }

    public function destroy(Video $video): RedirectResponse
    {
        Storage::disk('public')->delete(array_filter([$video->path, $video->thumbnail]));
        $video->delete();

        return back();
    }
}
