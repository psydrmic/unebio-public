<?php

namespace App\Support;

class RelationshipRadiusOptions
{
    public const KM_1 = '1km';

    public const KM_2_4 = '2-4km';

    public const KM_5_7 = '5-7km';

    public const KM_7_10 = '7-10km';

    public const KM_10_PLUS = '10km+';

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::KM_1 => '1 km',
            self::KM_2_4 => '2 à 4 km',
            self::KM_5_7 => '5 à 7 km',
            self::KM_7_10 => '7 à 10 km',
            self::KM_10_PLUS => '10 km et +',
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
