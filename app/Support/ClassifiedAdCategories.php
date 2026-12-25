<?php

namespace App\Support;

class ClassifiedAdCategories
{
    public const SELL = 'sell';

    public const GIVE = 'give';

    public const RENT = 'rent';

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::SELL => 'À vendre',
            self::GIVE => 'À donner',
            self::RENT => 'À louer',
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
