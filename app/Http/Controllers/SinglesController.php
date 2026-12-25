<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SinglesController extends Controller
{
    public function index(): Response
    {
        $cities = DB::table('users')
            ->whereNotNull('city')
            ->where('is_single', true)
            ->where('id', '!=', Auth::id())
            ->select('city', DB::raw('count(*) as count'))
            ->groupBy('city')
            ->orderBy('city')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->city,
                'count' => (int) $row->count,
            ])
            ->values();

        return Inertia::render('singles', [
            'cities' => $cities,
            'mainCity' => Auth::user()->city,
        ]);
    }

    /**
     * Version JSON de index(), pour le client mobile natif (voir routes/api.php).
     */
    public function cities(): JsonResponse
    {
        $cities = DB::table('users')
            ->whereNotNull('city')
            ->where('is_single', true)
            ->where('id', '!=', Auth::id())
            ->select('city', DB::raw('count(*) as count'))
            ->groupBy('city')
            ->orderBy('city')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->city,
                'count' => (int) $row->count,
            ])
            ->values();

        return response()->json($cities);
    }

    public function members(string $city): JsonResponse
    {
        $members = User::where('city', $city)
            ->where('is_single', true)
            ->where('id', '!=', Auth::id())
            ->select('id', 'name', 'username', 'avatar')
            ->orderBy('name')
            ->paginate(24)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username,
                'avatarUrl' => $u->avatarUrl(),
            ]);

        return response()->json($members);
    }
}
