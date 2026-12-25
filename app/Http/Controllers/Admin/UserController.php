<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $users = User::query()
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('name', "%{$search}%")
                ->orWhereLike('username', "%{$search}%")
                ->orWhereLike('email', "%{$search}%")))
            ->withCount(['posts', 'reportsReceived'])
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'avatarUrl' => $user->avatarUrl(),
                'city' => $user->city,
                'isSuspended' => $user->isSuspended(),
                'isEmailVerified' => $user->hasVerifiedEmail(),
                'suspensionReason' => $user->suspension_reason,
                'postsCount' => $user->posts_count,
                'reportsReceivedCount' => $user->reports_received_count,
                'createdAt' => $user->created_at->format('d M Y'),
            ]);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'search' => $search,
        ]);
    }

    public function suspend(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403, 'Impossible de suspendre le compte administrateur.');

        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $user->forceFill([
            'suspended_at' => now(),
            'suspension_reason' => $validated['reason'] ?? null,
        ])->save();

        return back();
    }

    public function unsuspend(User $user): RedirectResponse
    {
        $user->forceFill([
            'suspended_at' => null,
            'suspension_reason' => null,
        ])->save();

        return back();
    }

    public function verifyEmail(User $user): RedirectResponse
    {
        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        return back();
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403, 'Impossible de supprimer le compte administrateur.');

        \DB::transaction(function () use ($user) {
            $conversationIds = $user->conversations()->pluck('conversations.id');

            Conversation::whereIn('id', $conversationIds)->delete();

            $user->delete();
        });

        return back();
    }
}
