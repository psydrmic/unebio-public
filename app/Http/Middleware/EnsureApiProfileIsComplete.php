<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Équivalent JSON de EnsureProfileIsComplete pour le client mobile : renvoie
 * une erreur exploitable par l'app plutôt qu'une redirection vers une page
 * web qui n'existe pas côté natif.
 */
class EnsureApiProfileIsComplete
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->hasCompletedProfile()) {
            return response()->json([
                'message' => 'Le profil doit être complété (nom d\'utilisateur et ville) avant de continuer.',
                'profileComplete' => false,
            ], 409);
        }

        return $next($request);
    }
}
