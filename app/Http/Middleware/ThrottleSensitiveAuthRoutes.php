<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Symfony\Component\HttpFoundation\Response;

/**
 * Fortify ne fournit pas d'emplacement de configuration pour throttler
 * l'inscription ou la réinitialisation de mot de passe (contrairement à
 * login/two-factor/passkeys/verification, qui ont chacun leur entrée dans
 * `fortify.limiters`) : ces routes sont enregistrées par le package sans
 * aucun middleware de throttle. Comme on ne peut pas ajouter de middleware
 * à une route déjà enregistrée de façon fiable (l'ordre de démarrage des
 * providers entre l'appli et le package n'est pas garanti), ce middleware
 * est ajouté au groupe `fortify.middleware` — donc appliqué à TOUTES ses
 * routes — et délègue simplement au throttle natif de Laravel
 * (`Illuminate\Routing\Middleware\ThrottleRequests`, le même utilisé par
 * `throttle:xxx`) pour les seules routes qui en ont besoin.
 */
class ThrottleSensitiveAuthRoutes
{
    /**
     * Nom de la route Fortify => nom du limiteur RateLimiter à appliquer
     * (voir FortifyServiceProvider::configureRateLimiting).
     */
    private const LIMITERS = [
        'register.store' => 'register',
        'password.email' => 'password-email',
        'password.update' => 'password-update',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $limiter = self::LIMITERS[$request->route()?->getName()] ?? null;

        if ($limiter === null) {
            return $next($request);
        }

        return app(ThrottleRequests::class)->handle($request, $next, $limiter);
    }
}
