<?php

namespace App\Support;

class DailyRhythms
{
    public const MORNING = 'morning';

    public const EVENING = 'evening';

    public const NIGHT = 'night';

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::MORNING => 'Du matin',
            self::EVENING => 'Du soir',
            self::NIGHT => 'De nuit',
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
