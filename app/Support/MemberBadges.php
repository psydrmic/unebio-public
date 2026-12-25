<?php

namespace App\Support;

use App\Models\User;

/**
 * Titre affiché sur la bio et dans les résultats de recherche, calculé à
 * partir des points de vie (présence) et de mana (contribution positive)
 * de l'utilisateur — un même score peut redescendre si l'un des deux
 * indicateurs baisse, contrairement à un badge acquis une fois pour toutes.
 */
class MemberBadges
{
    public const ICONS = [
        'discreet' => 'Moon',
        'newcomer' => 'Sprout',
        'active' => 'Users',
        'devoted' => 'HeartHandshake',
        'pillar' => 'Landmark',
        'legend' => 'Crown',
    ];

    /**
     * @return array{key: string, score: int}
     */
    public static function forUser(User $user): array
    {
        $score = (int) round(($user->health_points + $user->mana_points) / 2);

        return ['key' => self::keyForScore($score), 'score' => $score];
    }

    private static function keyForScore(int $score): string
    {
        return match (true) {
            $score >= 90 => 'legend',
            $score >= 75 => 'pillar',
            $score >= 60 => 'devoted',
            $score >= 40 => 'active',
            $score >= 20 => 'newcomer',
            default => 'discreet',
        };
    }
}
