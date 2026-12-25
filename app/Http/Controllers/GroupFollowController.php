<?php

namespace App\Http\Controllers;

use App\Models\Group;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class GroupFollowController extends Controller
{
    public function store(Request $request, Group $group): RedirectResponse|JsonResponse
    {
        $request->user()->followedGroups()->syncWithoutDetaching([$group->id]);

        if ($request->wantsJson()) {
            return response()->json(['isFollowing' => true]);
        }

        return back();
    }

    public function destroy(Request $request, Group $group): RedirectResponse|JsonResponse
    {
        $request->user()->followedGroups()->detach($group->id);

        if ($request->wantsJson()) {
            return response()->json(['isFollowing' => false]);
        }

        return back();
    }
}
