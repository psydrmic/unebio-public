<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class NewMembersController extends Controller
{
    public function index(): Response
    {
        $newMembers = User::whereNull('suspended_at')
            ->whereNotNull('username')
            ->latest()
            ->paginate(20)
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'avatarUrl' => $user->avatarUrl(),
                'city' => $user->city,
                'isSingle' => $user->is_single,
            ]);

        return Inertia::render('new-members', [
            'newMembers' => $newMembers,
        ]);
    }
}
