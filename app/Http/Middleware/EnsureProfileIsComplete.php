<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureProfileIsComplete
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user &&
            (blank($user->username) || blank($user->city)) &&
            ! $request->is('complete-profile')
        ) {
            return redirect('/complete-profile');
        }

        return $next($request);
    }
}
