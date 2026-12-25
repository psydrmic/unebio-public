<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BioController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\ClassifiedAdsController;
use App\Http\Controllers\ClimatController;
use App\Http\Controllers\DiscoveriesController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\GroupCommentController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\GroupFollowController;
use App\Http\Controllers\GroupPostController;
use App\Http\Controllers\GroupPostReactionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PostReactionController;
use App\Http\Controllers\RelationsController;
use App\Http\Controllers\SinglesController;
use App\Http\Controllers\VideoController;
use App\Http\Controllers\VillageNewsController;
use App\Http\Requests\PostStoreRequest;
use App\Models\ClassifiedAd;
use App\Models\Discovery;
use App\Models\Event;
use App\Models\Group;
use App\Models\GroupPost;
use App\Models\Post;
use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API routes (client mobile natif Android)
|--------------------------------------------------------------------------
|
| Authentification par jeton Sanctum (Bearer), distincte de la session
| cookie utilisée par le site web/Inertia. Ne couvre pour l'instant que
| les modules déjà portés côté app : fil d'actualité, bio/profil,
| relations, singles, groupes, événements, petites annonces, vidéos,
| actualités de village, découvertes, climat, conversations,
| notifications — tous les modules du site sont désormais couverts.
|
| Note : les routes qui réutilisent un contrôleur web déjà lié à une
| autre route (même contrôleur + même méthode, chemin différent) passent
| par une closure plutôt que par la syntaxe [Controleur::class, 'methode'].
| Sans ça, Laravel Wayfinder (génération des helpers de routes
| TypeScript pour le front web) détecte plusieurs routes résolvant vers
| la même action et bascule l'export généré d'une fonction appelable
| vers un dictionnaire indexé par URI — ce qui casse les appels
| `Controller.methode()` / `Controller.methode.form()` déjà utilisés
| côté web pour ce contrôleur. La closure appelle exactement la même
| méthode, avec les mêmes paramètres : aucun changement de comportement.
*/

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1')->name('api.register');
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:login')
    ->name('api.login');

// Public comme sur le web (aucun compte requis pour /climat).
Route::get('/climat', fn (Request $request) => app(ClimatController::class)->index($request))->name('api.climat.index');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');
    Route::get('/me', [AuthController::class, 'me'])->name('api.me');
    Route::put('/complete-profile', [BioController::class, 'completeProfile'])->name('api.profile.complete.update');

    // Liste des villes : nécessaire dès l'écran "compléter le profil" (avant
    // que le profil soit considéré complet), donc en dehors du groupe
    // api.profile-complete ci-dessous.
    Route::get('/relations/cities', [RelationsController::class, 'cities'])->name('api.relations.cities');

    Route::middleware(['verified', 'api.profile-complete', 'api.not-suspended'])->group(function () {
        Route::get('/posts', fn (Request $request) => app(PostController::class)->index($request))->name('api.posts.index');
        Route::post('/posts', fn (PostStoreRequest $request) => app(PostController::class)->store($request))
            ->middleware('throttle:new-account-posts')
            ->name('api.posts.store');
        Route::post('/posts/{post}/react/{type}', fn (Request $request, Post $post, string $type) => app(PostReactionController::class)->toggle($request, $post, $type))
            ->name('api.posts.react');

        Route::get('/bio/me', [BioController::class, 'showSelf'])->name('api.bio.self');
        Route::put('/bio', [BioController::class, 'update'])->name('api.bio.update');
        Route::get('/bio/{user:username}', [BioController::class, 'show'])->name('api.bio.show');

        Route::get('/relations/{city}/members', fn (string $city) => app(RelationsController::class)->members($city))
            ->name('api.relations.members');

        Route::get('/singles/cities', [SinglesController::class, 'cities'])->name('api.singles.cities');
        Route::get('/singles/{city}/members', fn (string $city) => app(SinglesController::class)->members($city))
            ->name('api.singles.members');

        Route::get('/groups', [GroupController::class, 'index'])->name('api.groups.index');
        Route::post('/groups', fn (Request $request) => app(GroupController::class)->store($request))->name('api.groups.store');
        Route::get('/groups/{group:slug}', fn (Request $request, Group $group) => app(GroupController::class)->show($request, $group))
            ->name('api.groups.show');
        Route::post('/groups/{group}/follow', fn (Request $request, Group $group) => app(GroupFollowController::class)->store($request, $group))
            ->name('api.groups.follow');
        Route::delete('/groups/{group}/follow', fn (Request $request, Group $group) => app(GroupFollowController::class)->destroy($request, $group))
            ->name('api.groups.unfollow');
        Route::get('/group-feed', fn (Request $request) => app(GroupPostController::class)->feed($request))->name('api.group-posts.feed');
        Route::post('/groups/{group}/posts', fn (Request $request, Group $group) => app(GroupPostController::class)->store($request, $group))
            ->name('api.group-posts.store');
        Route::delete('/group-posts/{groupPost}', fn (Request $request, GroupPost $groupPost) => app(GroupPostController::class)->destroy($request, $groupPost))
            ->name('api.group-posts.destroy');
        Route::post('/group-posts/{groupPost}/react/{type}', fn (Request $request, GroupPost $groupPost, string $type) => app(GroupPostReactionController::class)->store($request, $groupPost, $type))
            ->name('api.group-posts.react');
        Route::post('/group-posts/{groupPost}/comments', fn (Request $request, GroupPost $groupPost) => app(GroupCommentController::class)->store($request, $groupPost))
            ->name('api.group-comments.store');

        Route::get('/events', fn (Request $request) => app(EventController::class)->index($request))->name('api.events.index');
        Route::post('/events', fn (Request $request) => app(EventController::class)->store($request))->name('api.events.store');
        Route::get('/events/{city}', fn (Request $request, string $city) => app(EventController::class)->show($request, $city))
            ->name('api.events.show');
        Route::post('/events/{event}/rsvp', fn (Request $request, Event $event) => app(EventController::class)->rsvp($request, $event))
            ->name('api.events.rsvp');
        Route::delete('/events/{event}', fn (Request $request, Event $event) => app(EventController::class)->destroy($request, $event))
            ->name('api.events.destroy');

        Route::get('/classified-ads', fn (Request $request) => app(ClassifiedAdsController::class)->index($request))
            ->name('api.classified-ads.index');
        Route::post('/classified-ads', fn (Request $request) => app(ClassifiedAdsController::class)->store($request))
            ->name('api.classified-ads.store');
        Route::post('/classified-ads/{classifiedAd}/settle', fn (Request $request, ClassifiedAd $classifiedAd) => app(ClassifiedAdsController::class)->settle($request, $classifiedAd))
            ->name('api.classified-ads.settle');

        Route::get('/videos', fn (Request $request) => app(VideoController::class)->index($request))->name('api.videos.index');
        Route::post('/videos', fn (Request $request) => app(VideoController::class)->store($request))->name('api.videos.store');
        Route::delete('/videos/{video}', fn (Request $request, Video $video) => app(VideoController::class)->destroy($request, $video))
            ->name('api.videos.destroy');

        Route::get('/village-news', fn (Request $request) => app(VillageNewsController::class)->index($request))
            ->name('api.village-news.index');
        Route::post('/village-news', fn (Request $request) => app(VillageNewsController::class)->store($request))
            ->name('api.village-news.store');
        Route::get('/village-news/{city}', fn (Request $request, string $city) => app(VillageNewsController::class)->show($request, $city))
            ->name('api.village-news.show');

        Route::get('/discoveries', fn (Request $request) => app(DiscoveriesController::class)->index($request))
            ->name('api.discoveries.index');
        Route::post('/discoveries', fn (Request $request) => app(DiscoveriesController::class)->store($request))
            ->name('api.discoveries.store');
        Route::delete('/discoveries/{discovery}', fn (Request $request, Discovery $discovery) => app(DiscoveriesController::class)->destroy($request, $discovery))
            ->name('api.discoveries.destroy');

        Route::get('/conversations', [ConversationController::class, 'index'])->name('api.conversations.index');
        Route::post('/conversations', [ConversationController::class, 'store'])
            ->middleware('throttle:new-account-conversations')
            ->name('api.conversations.store');
        Route::get('/conversations/{conversation}', [ConversationController::class, 'show'])->name('api.conversations.show');
        Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'sendMessage'])->name('api.conversations.messages.store');
        Route::post('/conversations/{conversation}/toggle-status', [ConversationController::class, 'toggleStatus'])->name('api.conversations.toggle-status');

        Route::get('/notifications', fn (Request $request) => app(NotificationController::class)->index($request))
            ->name('api.notifications.index');
        Route::get('/notifications/page', fn (Request $request) => app(NotificationController::class)->page($request))
            ->name('api.notifications.page');
        Route::post('/notifications/{id}/read', fn (Request $request, string $id) => app(NotificationController::class)->markAsRead($request, $id))
            ->name('api.notifications.read');
        Route::post('/notifications/read-all', fn (Request $request) => app(NotificationController::class)->markAllAsRead($request))
            ->name('api.notifications.read-all');
    });
});
