<?php

use App\Http\Controllers\BioViewController;
use App\Http\Controllers\ClassifiedAdsController;
use App\Http\Controllers\ClimatController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DiscoveriesController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\GroupCommentController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\GroupFollowController;
use App\Http\Controllers\GroupPostController;
use App\Http\Controllers\GroupPostReactionController;
use App\Http\Controllers\NewMembersController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OnlineUsersController;
use App\Http\Controllers\PollController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PostReactionController;
use App\Http\Controllers\RelationsController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SinglesController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\VideoController;
use App\Http\Controllers\VillageNewsController;
use App\Models\AttackAttempt;
use App\Models\BannedIp;
use App\Models\BioView;
use App\Models\Poll;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\User;
use App\Services\ImageCompressor;
use App\Support\CanadaCities;
use App\Support\DailyRhythms;
use App\Support\FeedPage;
use App\Support\Languages;
use App\Support\MemberBadges;
use App\Support\RelationshipRadiusOptions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

// Accueil = page climat. Le nom « home » est conservé pour les redirections et liens existants.
Route::get('/', [ClimatController::class, 'index'])->name('home');

// /climat redirige vers l'accueil (301). Le nom « climat.index » est gardé pour les liens existants.
Route::redirect('/climat', '/', 301)->name('climat.index');

Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');

Route::inertia('/politique-de-confidentialite', 'legal/privacy-policy')->name('legal.privacy');
Route::inertia('/conditions-generales', 'legal/terms')->name('legal.terms');
Route::inertia('/cookies', 'legal/cookies')->name('legal.cookies');
Route::inertia('/licences-donnees', 'legal/data-licenses')->name('legal.data-licenses');
Route::inertia('/regles-utilisation', 'legal/usage-rules')->name('legal.usage-rules');

Route::get('/climat/telechargement/donnees.csv', [ClimatController::class, 'downloadCsv'])
    ->middleware('throttle:climat-csv-download')
    ->name('climat.download.csv');
Route::get('/climat/telechargement/image/{key}', [ClimatController::class, 'downloadImage'])
    ->middleware('throttle:climat-image-download')
    ->name('climat.download.image');

Route::get('/donnees-securite', function () {
    $masquer = false; // mets false pour afficher les IP complètes

    $ip = fn (string $v) => !$masquer ? $v : (
        str_contains($v, ':')
            ? implode(':', array_slice(explode(':', $v), 0, 3)) . ':…'
            : preg_replace('/\.\d+$/', '.xxx', $v)
    );

    return response()->json([
        'total' => AttackAttempt::count(),
        'bannies' => BannedIp::count(),
        'recentes' => AttackAttempt::latest()->limit(50)->get()->map(fn ($a) => [
            'date' => $a->created_at->toIso8601String(),
            'ip' => $ip($a->ip),
            'path' => $a->path,
        ]),
        'top_ips' => AttackAttempt::selectRaw('ip, count(*) as total')
            ->groupBy('ip')->orderByDesc('total')->limit(10)->get()
            ->map(fn ($r) => ['ip' => $ip($r->ip), 'total' => $r->total]),
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/complete-profile', function (Request $request) {
        return Inertia::render('CompleteProfile', [
            'user' => [
                'name' => $request->user()->name,
                'username' => $request->user()->username,
                'city' => $request->user()->city,
                'avatarUrl' => $request->user()->avatarUrl(),
            ],
        ]);
    })->name('profile.complete');

    Route::put('/complete-profile', function (Request $request) {
        // La photo n'est exigée que si l'utilisateur n'en a pas déjà une
        // (évite de forcer un nouvel upload si cette étape est repassée
        // pour une autre raison que l'ajout initial du profil).
        $avatarRequired = blank($request->user()->avatar);

        $validated = $request->validate([
            'username' => [
                'required',
                'string',
                'alpha_dash',
                'max:50',
                'unique:users,username,'.$request->user()->id,
            ],
            'city' => [
                'required',
                'string',
                'in:'.implode(',', CanadaCities::list()),
            ],
            'avatar' => [$avatarRequired ? 'required' : 'nullable', 'image', 'max:10240'],
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'avatars');
        } else {
            unset($validated['avatar']);
        }

        $request->user()->update($validated);

        return redirect('/dashboard');
    })->name('profile.complete.update');
});
Route::middleware(['auth', 'verified', 'profile.complete', 'not-suspended'])->group(function () {
    Route::get('voisins', [DashboardController::class, 'index'])->name('dashboard');
});

Route::middleware(['auth', 'verified', 'profile.complete', 'not-suspended'])->group(function () {
    Route::get('/dashboard', [PostController::class, 'index'])->name('posts.index');
    Route::inertia('/points-de-vie-et-mana', 'health-mana-info')->name('health-mana.info');
    Route::inertia('/niveaux', 'levels-info')->name('levels.info');
    Route::get('/new-members', [NewMembersController::class, 'index'])->name('new-members.index');
    Route::post('/posts', [PostController::class, 'store'])->middleware('throttle:new-account-posts')->name('posts.store');
    Route::put('/posts/{post}', [PostController::class, 'update'])->name('posts.update'); // 👈 à ajouter
    Route::delete('/posts/{post}', [PostController::class, 'destroy'])->name('posts.destroy');

    Route::post('/posts/{post}/comments', [CommentController::class, 'store'])->name('comments.store');
    Route::post('/posts/{post}/react/{type}', [PostReactionController::class, 'toggle'])->name('posts.react');
    Route::post('/polls/{poll}/options/{option}/vote', [PollController::class, 'vote'])->name('polls.vote');

    Route::get('/discoveries', [DiscoveriesController::class, 'index'])->name('discoveries.index');
    Route::get('/village-news', [VillageNewsController::class, 'index'])->name('village-news.index');
    Route::get('/village-news/{city}', [VillageNewsController::class, 'show'])->name('village-news.show');
    Route::post('/village-news', [VillageNewsController::class, 'store'])->name('village-news.store');
    Route::get('/evenements', [EventController::class, 'index'])->name('events.index');
    Route::get('/evenements/{city}', [EventController::class, 'show'])->name('events.show');
    Route::post('/evenements', [EventController::class, 'store'])->name('events.store');
    Route::post('/evenements/{event}/rsvp', [EventController::class, 'rsvp'])->name('events.rsvp');
    Route::delete('/evenements/{event}', [EventController::class, 'destroy'])->name('events.destroy');
    Route::get('/recherche', [SearchController::class, 'index'])->name('search.index');
    Route::post('/bio-views/{user}/pin', [BioViewController::class, 'togglePin'])->name('bio-views.toggle-pin');
    Route::post('/discoveries', [DiscoveriesController::class, 'store'])->name('discoveries.store');
    Route::put('/discoveries/{discovery}', [DiscoveriesController::class, 'update'])->name('discoveries.update');
    Route::delete('/discoveries/{discovery}', [DiscoveriesController::class, 'destroy'])->name('discoveries.destroy');
    Route::get('/groupes/creer', [GroupController::class, 'create'])->name('groups.create');
    Route::post('/groupes', [GroupController::class, 'store'])->name('groups.store');
    Route::get('/groupes/{group}/modifier', [GroupController::class, 'edit'])->name('groups.edit');
    Route::put('/groupes/{group}', [GroupController::class, 'update'])->name('groups.update');
    Route::delete('/groupes/{group}', [GroupController::class, 'destroy'])->name('groups.destroy');
    Route::post('/groupes/{group}/suivre', [GroupFollowController::class, 'store'])->name('groups.follow');
    Route::delete('/groupes/{group}/suivre', [GroupFollowController::class, 'destroy'])->name('groups.unfollow');
    Route::get('/personnes-en-ligne', [OnlineUsersController::class, 'index'])->name('online-users.index');
    Route::get('/feed-groupe', [GroupPostController::class, 'feed'])->name('group-posts.feed');
    Route::post('/groupes/{group}/publications', [GroupPostController::class, 'store'])->name('group-posts.store');
    Route::delete('/group-posts/{groupPost}', [GroupPostController::class, 'destroy'])->name('group-posts.destroy');

    Route::post('/group-posts/{groupPost}/react/{type}', [GroupPostReactionController::class, 'store'])->name('group-posts.react');
    Route::post('/group-posts/{groupPost}/comments', [GroupCommentController::class, 'store'])->name('group-comments.store');
    Route::get('/videos', [VideoController::class, 'index'])->name('videos.index');
    Route::post('/videos', [VideoController::class, 'store'])->name('videos.store');
    Route::put('/videos/{video}', [VideoController::class, 'update'])->name('videos.update');
    Route::delete('/videos/{video}', [VideoController::class, 'destroy'])->name('videos.destroy');
    Route::get('/live', [VideoController::class, 'live'])->name('videos.live');
    Route::get('/classified-ads', [ClassifiedAdsController::class, 'index'])->name('classified-ads.index');
    Route::post('/classified-ads', [ClassifiedAdsController::class, 'store'])->name('classified-ads.store');
    Route::post('/classified-ads/{classifiedAd}/settle', [ClassifiedAdsController::class, 'settle'])->name('classified-ads.settle');

    Route::get('/relations', [RelationsController::class, 'index'])->name('relations.index');
    Route::get('/relations/{city}/members', [RelationsController::class, 'members'])->name('relations.members');

    Route::get('/singles', [SinglesController::class, 'index'])->name('singles.index');
    Route::get('/singles/{city}/members', [SinglesController::class, 'members'])->name('singles.members');

    Route::get('/conversations', [ConversationController::class, 'index'])->name('conversations.index');
    Route::post('/conversations', [ConversationController::class, 'store'])->middleware('throttle:new-account-conversations')->name('conversations.store');
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show'])->name('conversations.show');
    Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'sendMessage'])->name('conversations.messages.store');
    Route::post('/conversations/{conversation}/toggle-status', [ConversationController::class, 'toggleStatus'])->name('conversations.toggle-status');
    Route::post('/conversations/{conversation}/background', [ConversationController::class, 'updateBackground'])->name('conversations.background');
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('/mes-notifications', [NotificationController::class, 'page'])->name('notifications.page');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::post('/users/{user}/report', [ReportController::class, 'store'])->name('reports.store');
});

Route::get('/bio', function (Request $request) {
    return redirect('/bio/'.$request->user()->username);
})->middleware('auth')->name('bio.self');

Route::get('/bio/edit', function (Request $request) {
    return Inertia::render('BioEdit', [
        'user' => [
            ...$request->user()->only([
                'username', 'bio', 'city', 'favorite_meal', 'favorite_restaurant',
                'favorite_music_genre', 'favorite_movie', 'favorite_activity',
                'favorite_website', 'is_single', 'website_links',
                'personality_type', 'avoid_topics', 'avoid_topics_other',
                'relationship_goal', 'meeting_preference', 'employment_status',
                'languages', 'pets', 'favorite_video_game', 'favorite_artist',
                'favorite_canada_place', 'daily_rhythm', 'relationship_radius',
                'photo_albums',
            ]),
            'birthDate' => $request->user()->birth_date?->format('Y-m-d'),
            'heightFeet' => $request->user()->height_feet,
            'heightInches' => $request->user()->height_inches,
            'avatarUrl' => $request->user()->avatarUrl(),
        ],
    ]);
})->middleware('auth')->name('bio.edit');

Route::put('/bio', function (Request $request) {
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
        'website_links' => 'nullable|array|max:30',
        'website_links.*.title' => 'required|string|max:255',
        'website_links.*.url' => 'required|url:http,https|max:2048',
        'website_links.*.description' => 'nullable|string|max:500',
        'personality_type' => 'nullable|in:introvert,extrovert,ambivert',
        'birth_date' => 'nullable|date|before:today',
        'height_feet' => 'nullable|integer|min:1|max:8',
        'height_inches' => 'nullable|integer|min:0|max:11',
        'avoid_topics' => 'nullable|array|max:7',
        'avoid_topics.*' => 'string|in:climate,politics,religion,sex,money,family,other',
        'avoid_topics_other' => 'nullable|string|max:255',
        'relationship_goal' => 'nullable|in:new_relationships,not_looking',
        'meeting_preference' => 'nullable|in:in_person,virtual,both',
        'employment_status' => 'nullable|array|max:8',
        'employment_status.*' => 'string|in:unemployed,job_seeker,disability,employed,retired,student,entrepreneur,self_employed',
        'languages' => 'nullable|array|max:25',
        'languages.*' => 'string|in:'.implode(',', Languages::list()),
        'pets' => 'nullable|array|max:20',
        'pets.*.species' => 'required_with:pets|string|max:100',
        'pets.*.name' => 'required_with:pets|string|max:100',
        'favorite_video_game' => 'nullable|string|max:255',
        'favorite_artist' => 'nullable|string|max:255',
        'favorite_canada_place' => 'nullable|string|max:255',
        'daily_rhythm' => 'nullable|array',
        'daily_rhythm.*' => 'string|in:'.implode(',', DailyRhythms::keys()),
        'relationship_radius' => 'nullable|in:'.implode(',', RelationshipRadiusOptions::keys()),
        'photo_albums' => 'nullable|array|max:15',
        'photo_albums.*.title' => 'required|string|max:255',
        'photo_albums.*.url' => 'required|url|max:2048',
    ]);

    if ($request->hasFile('avatar')) {
        $validated['avatar'] = ImageCompressor::store($request->file('avatar'), 'avatars');
    } else {
        unset($validated['avatar']);
    }

    $request->user()->update($validated);

    return redirect('/bio/'.$request->user()->username);
})->middleware('auth')->name('bio.update');

Route::post('/bio/photos', function (Request $request) {
    $request->validate([
        'photo' => 'required|image|max:12288',
    ]);

    $user = $request->user();
    $photos = $user->photos ?? [];

    abort_if(count($photos) >= 5, 422, 'Tu as déjà atteint la limite de 5 photos.');

    $photos[] = ImageCompressor::store($request->file('photo'), 'gallery');
    $user->update(['photos' => $photos]);

    return back();
})->middleware('auth')->name('bio.photos.store');

Route::delete('/bio/photos/{index}', function (Request $request, int $index) {
    $user = $request->user();
    $photos = $user->photos ?? [];

    if (isset($photos[$index])) {
        Storage::disk('public')->delete($photos[$index]);
        unset($photos[$index]);
        $user->update(['photos' => array_values($photos)]);
    }

    return back();
})->middleware('auth')->name('bio.photos.destroy');

Route::post('/bio/cover-photo', function (Request $request) {
    $request->validate([
        'cover_photo' => 'required|image|max:10240',
    ]);

    $request->user()->update([
        'cover_photo' => ImageCompressor::store($request->file('cover_photo'), 'covers'),
    ]);

    return back();
})->middleware('auth')->name('bio.cover-photo.store');

Route::get('/bio/{user:username}', function (Request $request, User $user) {
    $postsQuery = $user->posts()
        ->whereNull('city')
        ->with([
            'user:id,name,username,avatar,city',
            'comments.user:id,name,username,avatar',
            'reactions',
            'poll.options',
            'poll.votes',
        ])
        ->latest();

    $postsCount = $request->wantsJson() ? null : (clone $postsQuery)->count();

    $posts = FeedPage::paginate($postsQuery, $request, fn (Post $post) => [
        ...$post->toArray(),
        'reactions' => PostReaction::summaryFor($post, auth()->id()),
        'poll' => $post->poll ? [
            'id' => $post->poll->id,
            ...Poll::summaryFor($post->poll, auth()->id()),
        ] : null,
    ]);

    if ($request->wantsJson()) {
        return response()->json($posts);
    }

    if (auth()->check() && auth()->id() !== $user->id) {
        BioView::updateOrCreate(
            ['viewer_id' => auth()->id(), 'viewed_user_id' => $user->id],
            ['viewed_at' => now()],
        );
    }

    return Inertia::render('Bio', [
        'user' => [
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
            'relationsCount' => $user->conversations()->count(),
            'discoveriesCount' => $user->discoveries()->count(),
            'classifiedAdsCount' => $user->classifiedAds()->count(),
            'groupsCount' => $user->groups()->count(),
            'villageNewsCount' => $user->posts()->whereNotNull('city')->count(),
            'videosCount' => $user->videos()->count(),
            'healthPoints' => $user->displayedHealthPoints(),
            'manaPoints' => $user->mana_points,
            'websiteLinks' => $user->website_links ?? [],
            'photos' => $user->photoUrls(),
            'personalityType' => $user->personality_type,
            'age' => $user->age(),
            'height' => $user->heightLabel(),
            'avoidTopics' => $user->avoid_topics ?? [],
            'avoidTopicsOther' => $user->avoid_topics_other,
            'relationshipGoal' => $user->relationship_goal,
            'meetingPreference' => $user->meeting_preference,
            'employmentStatus' => $user->employment_status ?? [],
            'languages' => $user->languages ?? [],
            'pets' => $user->pets ?? [],
            'favoriteVideoGame' => $user->favorite_video_game,
            'favoriteArtist' => $user->favorite_artist,
            'favoriteCanadaPlace' => $user->favorite_canada_place,
            'dailyRhythm' => $user->daily_rhythm ?? [],
            'relationshipRadius' => $user->relationship_radius,
            'photoAlbums' => $user->photo_albums ?? [],
            'posts' => $posts,
            'postsCount' => $postsCount,
            'isPublicProfile' => (bool) $user->is_public_profile,
            'badge' => MemberBadges::forUser($user),
        ],
    ]);
})->name('bio.show');

// Page publique du groupe (infos + publications en lecture seule), liée par
// slug plutôt que par id pour rester indexable : voir GroupController::show.
Route::get('/groupes/{group:slug}', [GroupController::class, 'show'])->name('groups.show');

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
