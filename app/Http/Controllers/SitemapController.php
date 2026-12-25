<?php

namespace App\Http\Controllers;

use App\Models\Group;
use App\Models\User;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    /**
     * Sitemap XML des pages publiques indexables : la page d'accueil, les
     * pages de connexion/inscription, les pages légales statiques, les bios
     * des membres ayant explicitement consenti à être visibles sur le Web
     * (users.is_public_profile), et les pages de groupe (publiques par
     * défaut). Doit rester alignée avec les règles Allow de
     * public/robots.txt.
     *
     * Mis en cache 1h : la liste des bios publiques ne change pas assez vite
     * pour justifier une requête DB à chaque passage de robot d'indexation.
     */
    public function index(): Response
    {
        $xml = Cache::remember('sitemap.xml', 3600, function () {
            $baseUrl = config('app.public_url');

            $staticUrls = [
                ['loc' => $baseUrl.'/', 'changefreq' => 'daily', 'priority' => '1.0'],
                ['loc' => $baseUrl.'/login', 'changefreq' => 'monthly', 'priority' => '0.5'],
                ['loc' => $baseUrl.'/register', 'changefreq' => 'monthly', 'priority' => '0.5'],
                ['loc' => $baseUrl.'/politique-de-confidentialite', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['loc' => $baseUrl.'/conditions-generales', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['loc' => $baseUrl.'/cookies', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['loc' => $baseUrl.'/licences-donnees', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['loc' => $baseUrl.'/regles-utilisation', 'changefreq' => 'yearly', 'priority' => '0.3'],
                ['loc' => $baseUrl.'/climat', 'changefreq' => 'daily', 'priority' => '0.4'],
            ];

            $bioUrls = User::query()
                ->where('is_public_profile', true)
                ->whereNotNull('username')
                ->orderBy('id')
                ->pluck('username')
                ->map(fn (string $username) => [
                    'loc' => $baseUrl.'/bio/'.$username,
                    'changefreq' => 'weekly',
                    'priority' => '0.6',
                ]);

            $groupUrls = Group::query()
                ->orderBy('id')
                ->pluck('slug')
                ->map(fn (string $slug) => [
                    'loc' => $baseUrl.'/groupes/'.$slug,
                    'changefreq' => 'weekly',
                    'priority' => '0.5',
                ]);

            $urls = collect($staticUrls)->concat($bioUrls)->concat($groupUrls);

            return view('sitemap', ['urls' => $urls])->render();
        });

        return response($xml, 200)->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
