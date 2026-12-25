<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Équivalent JSON de EnsureUserIsNotSuspended : révoque le jeton en cours
 * plutôt que d'invalider une session, puisque le client mobile n'en a pas.
 */
class EnsureApiUserIsNotSuspended
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user?->isSuspended()) {
            // Sanctum's PHPDoc claims currentAccessToken() is non-nullable, but it can
            // be null (e.g. session-guard auth); the nullsafe call is intentional.
            // @phpstan-ignore nullsafe.neverNull
            $user->currentAccessToken()?->delete();

            abort(403, $user->suspension_reason
                ?? 'Ton compte a été suspendu. Contacte le support pour plus de détails.');
        }

        return $next($request);
    }
}
