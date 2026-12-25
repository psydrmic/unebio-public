<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Report;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString() ?: 'pending';

        $reports = Report::with(['reporter:id,name,username,avatar', 'reportedUser:id,name,username,avatar'])
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Report $report) => [
                'id' => $report->id,
                'reason' => $report->reason,
                'details' => $report->details,
                'status' => $report->status,
                'createdAt' => $report->created_at->diffForHumans(),
                'reporter' => [
                    'id' => $report->reporter->id,
                    'name' => $report->reporter->name,
                    'username' => $report->reporter->username,
                ],
                'reportedUser' => [
                    'id' => $report->reportedUser->id,
                    'name' => $report->reportedUser->name,
                    'username' => $report->reportedUser->username,
                    'avatarUrl' => $report->reportedUser->avatarUrl(),
                ],
            ]);

        return Inertia::render('admin/reports/index', [
            'reports' => $reports,
            'status' => $status,
        ]);
    }

    public function resolve(Report $report): RedirectResponse
    {
        $report->update(['status' => 'resolved']);

        return back();
    }

    public function dismiss(Report $report): RedirectResponse
    {
        $report->update(['status' => 'dismissed']);

        return back();
    }
}
