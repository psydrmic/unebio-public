<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ImageCompressor;
use App\Support\CanadaCities;
use App\Support\DailyRhythms;
use App\Support\Languages;
use App\Support\MemberBadges;
use App\Support\RelationshipRadiusOptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BioController extends Controller
{
    /**
     * Étape obligatoire après l'inscription (comme /complete-profile côté
     * web) : nom d'utilisateur + ville, avant d'accéder au reste de l'app.
     */
    public function completeProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $avatarRequired = blank($user->avatar);

        $validated = $request->validate([
            'username' => [
                'required', 'string', 'alpha_dash', 'max:50',
                'unique:users,username,'.$user->id,
            ],
            'city' => ['required', 'string', 'in:'.implode(',', CanadaCities::list())],
            'avatar' => [$avatarRequired ? 'required' : 'nullable', 'image', 'max:10240'],
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'avatars');
        } else {
            unset($validated['avatar']);
        }

        $user->update($validated);

        return response()->json(['ok' => true]);
    }

    public function show(Request $request, User $user): JsonResponse
    {
        return response()->json($this->transform($user));
    }

    public function showSelf(Request $request): JsonResponse
    {
        return response()->json($this->transform($request->user()));
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'bio' => 'nullable|string|max:1000',
            'city' => 'nullable|string|in:'.implode(',', CanadaCities::list()),
            'favorite_meal' => 'nullable|string|max:255',
            'favorite_restaurant' => 'nullable|string|max:255',
            'favorite_music_genre' => 'nullable|string|max:255',
            'favorite_movie' => 'nullable|string|max:255',
            'favorite_activity' => 'nullable|string|max:255',
            'favorite_website' => 'nullable|string|max:255',
            'is_single' => 'boolean',
            'avatar' => 'nullable|image|max:10240',
            'personality_type' => 'nullable|in:introvert,extrovert,ambivert',
            'birth_date' => 'nullable|date|before:today',
            'height_feet' => 'nullable|integer|min:1|max:8',
            'height_inches' => 'nullable|integer|min:0|max:11',
            'relationship_goal' => 'nullable|in:new_relationships,not_looking',
            'meeting_preference' => 'nullable|in:in_person,virtual,both',
            'languages' => 'nullable|array|max:25',
            'languages.*' => 'string|in:'.implode(',', Languages::list()),
            'daily_rhythm' => 'nullable|array',
            'daily_rhythm.*' => 'string|in:'.implode(',', DailyRhythms::keys()),
            'relationship_radius' => 'nullable|in:'.implode(',', RelationshipRadiusOptions::keys()),
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'avatars');
        } else {
            unset($validated['avatar']);
        }

        $user->update($validated);

        return response()->json($this->transform($user->fresh()));
    }

    /**
     * @return array<string, mixed>
     */
    private function transform(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'avatarUrl' => $user->avatarUrl(),
            'coverPhotoUrl' => $user->coverPhotoUrl(),
            'bio' => $user->bio,
            'city' => $user->city,
            'favoriteMeal' => $user->favorite_meal,
            'favoriteRestaurant' => $user->favorite_restaurant,
            'favoriteMusicGenre' => $user->favorite_music_genre,
            'favoriteMovie' => $user->favorite_movie,
            'favoriteActivity' => $user->favorite_activity,
            'favoriteWebsite' => $user->favorite_website,
            'isSingle' => $user->is_single,
            'websiteLinks' => $user->website_links ?? [],
            'photos' => $user->photoUrls(),
            'personalityType' => $user->personality_type,
            'age' => $user->age(),
            'height' => $user->heightLabel(),
            'relationshipGoal' => $user->relationship_goal,
            'meetingPreference' => $user->meeting_preference,
            'languages' => $user->languages ?? [],
            'dailyRhythm' => $user->daily_rhythm ?? [],
            'relationshipRadius' => $user->relationship_radius,
            'healthPoints' => $user->displayedHealthPoints(),
            'manaPoints' => $user->mana_points,
            'isPublicProfile' => (bool) $user->is_public_profile,
            'badge' => MemberBadges::forUser($user),
        ];
    }
}
