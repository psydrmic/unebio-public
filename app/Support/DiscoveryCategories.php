<?php

namespace App\Support;

class DiscoveryCategories
{
    public const MUSIC = 'music';

    public const WEBSITES = 'websites';

    public const BOOKS = 'books';

    public const EVENTS = 'events';

    public const JOBS = 'jobs';

    public const RESTAURANTS = 'restaurants';

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::MUSIC => 'Beat à partager (Musique)',
            self::WEBSITES => 'Nouveaux sites web',
            self::BOOKS => 'Nouveaux livres',
            self::EVENTS => 'Évènements à assister',
            self::JOBS => 'Emploi à partager',
            self::RESTAURANTS => "Plat d'un restaurant à essayer",
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function keys(): array
    {
        return array_keys(self::labels());
    }
}
