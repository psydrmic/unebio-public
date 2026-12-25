<?php

use App\Http\Middleware\EnsureApiProfileIsComplete;
use App\Http\Middleware\EnsureApiUserIsNotSuspended;
use App\Http\Middleware\EnsureIsAdmin;
use App\Http\Middleware\EnsureProfileIsComplete;
use App\Http\Middleware\EnsureUserIsNotSuspended;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\HandleLocale;
use App\Http\Middleware\UpdateLastSeen;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state', 'locale']);
	$middleware->append(\App\Http\Middleware\LogAttackAttempts::class);
        $middleware->web(append: [
            HandleAppearance::class,
            HandleLocale::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            UpdateLastSeen::class,
        ]);
        $middleware->alias([
            'profile.complete' => EnsureProfileIsComplete::class,
            'admin' => EnsureIsAdmin::class,
            'not-suspended' => EnsureUserIsNotSuspended::class,
            'api.profile-complete' => EnsureApiProfileIsComplete::class,
            'api.not-suspended' => EnsureApiUserIsNotSuspended::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Sans ça, une erreur (429 après un rate limit, 403, 404, 500...)
        // affiche la page d'erreur brute de Laravel au lieu de rester dans
        // l'appli Inertia — déroutant, surtout pour un simple 429 déclenché
        // par un double-clic sur "renvoyer le courriel".
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            if (
                ! app()->hasDebugModeEnabled()
                && ! $request->expectsJson()
                && in_array($status, [401, 403, 404, 419, 429, 500, 503], true)
            ) {
                // Le message de l'exception n'est affiché que pour les codes
                // où l'appli s'en sert volontairement pour une raison
                // précise (compte suspendu, mode maintenance) : jamais pour
                // 500 (fuite potentielle de détails internes) ni pour les
                // messages techniques par défaut du framework (401/419/429).
                $message = in_array($status, [403, 503], true) ? $e->getMessage() : null;

                return Inertia::render('error', [
                    'status' => $status,
                    'message' => $message ?: null,
                ])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
    })->create();
