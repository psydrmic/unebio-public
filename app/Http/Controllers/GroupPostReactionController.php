<?php

namespace App\Http\Controllers;

use App\Models\GroupPost;
use App\Models\GroupPostReaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class GroupPostReactionController extends Controller
{
    public function store(Request $request, GroupPost $groupPost, string $type): RedirectResponse|JsonResponse
    {
        abort_unless(in_array($type, GroupPostReaction::TYPES, true), 404);

        $existing = GroupPostReaction::where('group_post_id', $groupPost->id)
            ->where('user_id', $request->user()->id)
            ->where('type', $type)
            ->first();

        if ($existing) {
            $existing->delete();
        } else {
            if (in_array($type, GroupPostReaction::MUTUALLY_EXCLUSIVE, true)) {
                GroupPostReaction::where('group_post_id', $groupPost->id)
                    ->where('user_id', $request->user()->id)
                    ->whereIn('type', GroupPostReaction::MUTUALLY_EXCLUSIVE)
                    ->delete();
            }

            GroupPostReaction::create([
                'group_post_id' => $groupPost->id,
                'user_id' => $request->user()->id,
                'type' => $type,
            ]);
        }

        // Pas de reload de page complet : ça perdrait les publications déjà
        // chargées par le défilement infini du feed groupe.
        if ($request->wantsJson()) {
            return response()->json(
                GroupPostReaction::summaryFor($groupPost->load('reactions'), $request->user()->id),
            );
        }

        return back();
    }
}
