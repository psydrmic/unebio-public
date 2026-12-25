<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class HandleLocale
{
    public const SUPPORTED_LOCALES = [
        'fr', 'en', 'es', 'zh', 'ar', 'pt', 'it', 'de', 'ru', 'vi',
        'ht', 'tl', 'pa', 'ur', 'hi', 'bn', 'ja', 'ko', 'pl', 'ro',
        'el', 'tr', 'fa', 'nl', 'uk',
    ];

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->cookie('locale');

        if (! in_array($locale, self::SUPPORTED_LOCALES, true)) {
            $locale = config('app.locale');
        }

        App::setLocale($locale);

        return $next($request);
    }
}
