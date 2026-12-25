<?php

namespace App\Http\Controllers;

use App\Events\PollVoteUpdated;
use App\Models\Poll;
use App\Models\PollOption;
use App\Models\PollVote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PollController extends Controller
{
    public function vote(Request $request, Poll $poll, PollOption $option): RedirectResponse|JsonResponse
    {
        abort_unless($option->poll_id === $poll->id, 404);

        PollVote::updateOrCreate(
            ['poll_id' => $poll->id, 'user_id' => $request->user()->id],
            ['poll_option_id' => $option->id],
        );

        $summary = Poll::summaryFor($poll->load(['options', 'votes']), $request->user()->id);

        broadcast(new PollVoteUpdated(
            $poll->post_id,
            $poll->id,
            $summary['options'],
            $summary['totalVotes'],
        ))->toOthers();

        if ($request->wantsJson()) {
            return response()->json(['id' => $poll->id, ...$summary]);
        }

        return back();
    }
}
