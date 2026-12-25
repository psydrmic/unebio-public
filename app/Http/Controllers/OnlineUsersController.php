<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class OnlineUsersController extends Controller
{
    public function index(): Response
    {
        $users = User::whereNotNull('username')
            ->whereNull('suspended_at')
            ->where('last_seen_at', '>=', now()->subMinutes(5))
            ->orderByDesc('last_seen_at')
            ->paginate(30)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username,
                'avatarUrl' => $u->avatarUrl(),
                'city' => $u->city,
                'isSingle' => $u->is_single,
            ]);

        return Inertia::render('online-users', [
            'users' => $users,
            'totalOnline' => $users->total(),
        ]);
    }
}
