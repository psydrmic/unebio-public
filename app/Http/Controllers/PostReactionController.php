<?php

namespace App\Http\Controllers;

use App\Events\PostReactionUpdated;
use App\Models\Post;
use App\Models\PostReaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PostReactionController extends Controller
{
    public function toggle(Request $request, Post $post, string $type): RedirectResponse|JsonResponse
    {
        abort_unless(in_array($type, PostReaction::TYPES, true), 404);

        $user = $request->user();

        $existing = PostReaction::where('post_id', $post->id)
            ->where('user_id', $user->id)
            ->where('type', $type)
            ->first();

        if ($existing) {
            $existing->delete();

            $this->broadcastCounts($post);

            return $this->respond($request, $post);
        }

        if (in_array($type, PostReaction::MUTUALLY_EXCLUSIVE, true)) {
            PostReaction::where('post_id', $post->id)
                ->where('user_id', $user->id)
                ->whereIn('type', PostReaction::MUTUALLY_EXCLUSIVE)
                ->delete();
        }

        PostReaction::create([
            'post_id' => $post->id,
            'user_id' => $user->id,
            'type' => $type,
        ]);

        // "Je le partage sur ma bio" republie vraiment le contenu chez toi.
        if ($type === 'share' && $post->user_id !== $user->id) {
            $post->loadMissing('user:id,username');

            $user->posts()->create([
                'content' => "🔁 Partagé de @{$post->user->username} : {$post->content}",
                'image' => $post->image,
            ]);
        }

        $this->broadcastCounts($post);

        return $this->respond($request, $post);
    }

    /**
     * Sans reload de page complet (indispensable pour ne pas perdre l'état
     * accumulé du défilement infini du feed), l'appel JSON reçoit juste le
     * résumé des réactions du post concerné.
     */
    private function respond(Request $request, Post $post): RedirectResponse|JsonResponse
    {
        if ($request->wantsJson()) {
            return response()->json(
                PostReaction::summaryFor($post->load('reactions'), $request->user()->id),
            );
        }

        return back();
    }

    private function broadcastCounts(Post $post): void
    {
        broadcast(new PostReactionUpdated(
            $post->id,
            PostReaction::summaryFor($post->load('reactions'), null)['counts'],
        ))->toOthers();
    }
}
