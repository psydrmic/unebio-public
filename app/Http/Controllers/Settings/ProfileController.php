<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\ClassifiedAd;
use App\Models\Comment;
use App\Models\Discovery;
use App\Models\Event;
use App\Models\EventRsvp;
use App\Models\Group;
use App\Models\GroupComment;
use App\Models\GroupPost;
use App\Models\Message;
use App\Models\Post;
use App\Models\Report;
use App\Models\Video;
use App\Services\ImageCompressor;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'nextDataExportAt' => $user->last_data_exported_at
                ?->copy()->addMonth(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'avatars');
        } else {
            unset($validated['avatar']);
        }

        $request->user()->fill($validated);

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Exporte l'ensemble des données de l'utilisateur au format JSON, pour
     * lui permettre de les récupérer avant une éventuelle suppression du
     * compte.
     */
    public function export(Request $request): StreamedResponse|RedirectResponse
    {
        $user = $request->user();

        if ($user->last_data_exported_at?->gt(now()->subMonth())) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('You can only export your data once per month. Next export available on :date.', [
                    'date' => $user->last_data_exported_at->copy()->addMonth()->translatedFormat('d/m/Y'),
                ]),
            ]);

            return to_route('profile.edit');
        }

        $data = [
            'profile' => $user->only([
                'name', 'username', 'email', 'bio', 'city',
                'favorite_meal', 'favorite_restaurant', 'favorite_music_genre',
                'favorite_movie', 'favorite_activity', 'favorite_website',
                'is_single', 'is_public_profile', 'website_links', 'photos',
                'personality_type', 'birth_date', 'height_feet', 'height_inches',
                'avoid_topics', 'avoid_topics_other', 'relationship_goal',
                'meeting_preference', 'employment_status', 'languages', 'pets',
                'favorite_video_game', 'favorite_artist', 'favorite_canada_place',
                'daily_rhythm', 'relationship_radius', 'photo_albums', 'created_at',
            ]),
            'posts' => Post::where('user_id', $user->id)->get(['id', 'content', 'city', 'created_at']),
            'comments' => Comment::where('user_id', $user->id)->get(['id', 'post_id', 'content', 'created_at']),
            'group_posts' => GroupPost::where('user_id', $user->id)->get(['id', 'group_id', 'content', 'created_at']),
            'group_comments' => GroupComment::where('user_id', $user->id)->get(['id', 'group_post_id', 'content', 'created_at']),
            'classified_ads' => ClassifiedAd::where('user_id', $user->id)->get(['id', 'title', 'category', 'created_at']),
            'videos' => Video::where('user_id', $user->id)->get(['id', 'title', 'description', 'created_at']),
            'events' => Event::where('user_id', $user->id)->get(['id', 'title', 'description', 'city', 'starts_at', 'ends_at']),
            'event_rsvps' => EventRsvp::where('user_id', $user->id)->get(['id', 'event_id', 'status', 'created_at']),
            'groups' => Group::where('user_id', $user->id)->get(['id', 'name', 'description', 'city', 'created_at']),
            'followed_groups' => $user->followedGroups()->get(['groups.id', 'groups.name']),
            'discoveries' => Discovery::where('user_id', $user->id)->get(['id', 'title', 'category', 'url', 'created_at']),
            'messages' => Message::where('user_id', $user->id)->get(['id', 'conversation_id', 'content', 'created_at']),
            'reports_made' => Report::where('reporter_id', $user->id)->get(['id', 'reported_user_id', 'reason', 'details', 'created_at']),
        ];

        $user->forceFill(['last_data_exported_at' => now()])->save();

        $filename = 'mes-donnees-bio-'.now()->format('Y-m-d').'.json';

        return response()->streamDownload(
            fn () => print (json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)),
            $filename,
            ['Content-Type' => 'application/json'],
        );
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
