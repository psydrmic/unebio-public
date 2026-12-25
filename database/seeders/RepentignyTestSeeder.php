<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RepentignyTestSeeder extends Seeder
{
    public function run(): void
    {
        $firstNames = [
            'Olivier', 'Camille', 'Léa', 'Émile', 'Alice', 'Noah', 'Rosalie',
            'Liam', 'Charlie', 'Mia', 'Antoine', 'Juliette', 'Gabriel', 'Zoé',
            'Thomas', 'Florence', 'William', 'Laurence', 'Nathan', 'Chloé',
        ];

        $lastNames = [
            'Tremblay', 'Gagnon', 'Roy', 'Côté', 'Bouchard', 'Gauthier',
            'Morin', 'Lavoie', 'Fortin', 'Gagné', 'Ouellet', 'Pelletier',
            'Bélanger', 'Lévesque', 'Bergeron', 'Leblanc', 'Paquette', 'Girard',
        ];

        for ($i = 1; $i <= 100; $i++) {
            $name = $firstNames[array_rand($firstNames)].' '.$lastNames[array_rand($lastNames)];
            $username = 'repentigny'.str_pad((string) $i, 3, '0', STR_PAD_LEFT);

            User::create([
                'name' => $name,
                'username' => $username,
                'email' => $username.'@exemple-test.local',
                'password' => Hash::make(Str::random(16)),
                'city' => 'Repentigny',
                'avatar' => 'https://i.pravatar.cc/150?img='.(($i % 70) + 1),
                'bio' => 'Profil de test généré automatiquement.',
            ]);
        }
    }
}
