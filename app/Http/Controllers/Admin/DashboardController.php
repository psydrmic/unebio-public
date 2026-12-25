<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ClassifiedAd;
use App\Models\Comment;
use App\Models\Post;
use App\Models\Report;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $signupsByDay = DB::table('users')
            ->where('created_at', '>=', now()->subDays(14))
            ->select(DB::raw('date(created_at) as day'), DB::raw('count(*) as count'))
            ->groupBy('day')
            ->orderBy('day')
            ->get()
            ->map(fn (object $row) => [
                'day' => (string) $row->day,
                'count' => (int) $row->count,
            ])
            ->values();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'totalUsers' => User::count(),
                'suspendedUsers' => User::whereNotNull('suspended_at')->count(),
                'totalPosts' => Post::count(),
                'totalComments' => Comment::count(),
                'totalClassifiedAds' => ClassifiedAd::count(),
                'pendingReports' => Report::where('status', 'pending')->count(),
                'newUsersLast7Days' => User::where('created_at', '>=', now()->subDays(7))->count(),
                'activeLast7Days' => User::where('last_active_at', '>=', now()->subDays(7))->count(),
            ],
            'signupsByDay' => $signupsByDay,
        ]);
    }
}
