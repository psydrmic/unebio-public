<?php

namespace App\Support;

class Languages
{
    /**
     * @return array<int, string>
     */
    public static function list(): array
    {
        return [
            'Français', 'Anglais', 'Espagnol', 'Mandarin', 'Arabe',
            'Portugais', 'Italien', 'Allemand', 'Russe', 'Vietnamien',
            'Créole haïtien', 'Tagalog', 'Pendjabi', 'Ourdou', 'Hindi',
            'Bengali', 'Japonais', 'Coréen', 'Polonais', 'Roumain',
            'Grec', 'Turc', 'Persan (Farsi)', 'Néerlandais', 'Ukrainien',
        ];
    }
}
