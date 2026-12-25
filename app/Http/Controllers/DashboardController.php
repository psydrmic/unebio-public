<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        $cityUsers = $user->city
            ? User::where('city', $user->city)
                ->where('id', '!=', $user->id)
                ->select('id', 'name', 'username', 'avatar', 'city', 'is_single')
                ->inRandomOrder()
                ->paginate(30)
                ->withQueryString()
                ->through(fn ($u) => [
                    'id' => $u->id,
                    'name' => $u->name,
                    'username' => $u->username,
                    'avatarUrl' => $u->avatarUrl(),
                    'isSingle' => $u->is_single,
                ])
            : null;

        return Inertia::render('voisins', [
            'city' => $user->city,
            'cityUsers' => $cityUsers,
        ]);
    }
}
