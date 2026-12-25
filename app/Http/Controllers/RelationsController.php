<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\CanadaCities;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RelationsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('relations');
    }

    public function cities(): JsonResponse
    {
        return response()->json(CanadaCities::list());
    }

    public function members(string $city): JsonResponse
    {
        abort_unless(in_array($city, CanadaCities::list(), true), 404);

        $query = User::where('city', $city)
            ->where('id', '!=', Auth::id())
            ->select('id', 'name', 'username', 'avatar', 'is_single');

        $members = $this->orderBySeed($query, $this->randomSeed('relations_seed_'.$city))
            ->paginate(24)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username,
                'avatarUrl' => $u->avatarUrl(),
                'isSingle' => $u->is_single,
            ]);

        return response()->json($members);
    }
}
