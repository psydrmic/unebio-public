<?php

namespace App\Http\Controllers;

use App\Models\BioView;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class BioViewController extends Controller
{
    private const MAX_PINNED = 5;

    /**
     * Épingle ou désépingle un profil dans "Dernières bios regardées"
     * (maximum 3 épinglés à la fois).
     */
    public function togglePin(Request $request, User $user): RedirectResponse
    {
        $viewer = $request->user();

        $view = BioView::where('viewer_id', $viewer->id)
            ->where('viewed_user_id', $user->id)
            ->first();

        abort_unless($view !== null, 404);

        if (! $view->pinned) {
            $pinnedCount = BioView::where('viewer_id', $viewer->id)
                ->where('pinned', true)
                ->count();

            abort_if($pinnedCount >= self::MAX_PINNED, 422, __('messages.bio_views.max_pinned'));
        }

        $view->update(['pinned' => ! $view->pinned]);

        return back();
    }
}
