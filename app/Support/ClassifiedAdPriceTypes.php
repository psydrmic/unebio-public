<?php

namespace App\Support;

class ClassifiedAdPriceTypes
{
    public const MONTHLY = 'monthly';

    public const WEEKLY = 'weekly';

    public const ONE_TIME = 'one_time';

    public const FREE = 'free';

    public const OTHER = 'other';

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::MONTHLY => 'Par mois',
            self::WEEKLY => 'Par semaine',
            self::ONE_TIME => 'Un seul paiement',
            self::FREE => 'Gratuit',
            self::OTHER => 'Autre',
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
