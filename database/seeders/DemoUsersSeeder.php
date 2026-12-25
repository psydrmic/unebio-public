<?php

namespace Database\Seeders;

use App\Models\User;
use App\Support\CanadaCities;
use App\Support\Languages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DemoUsersSeeder extends Seeder
{
    /**
     * Génère ~1000 profils de démonstration : villes, statut célibataire,
     * avatars et plusieurs champs de profil, tous variés au hasard.
     * Utile pour visualiser le rendu des pages (Dashboard, Trouver des
     * relations, Membres célibataires, etc.) avec un volume réaliste.
     */
    public function run(): void
    {
        $cities = CanadaCities::list();
        $languages = Languages::list();

        $personalityTypes = ['introvert', 'extrovert', 'ambivert'];
        $employmentStatuses = [
            'unemployed', 'job_seeker', 'disability', 'employed',
            'retired', 'student', 'entrepreneur', 'self_employed',
        ];
        $relationshipGoals = ['new_relationships', 'not_looking'];
        $meetingPreferences = ['in_person', 'virtual', 'both'];
        $dailyRhythms = ['morning', 'evening', 'night'];
        $relationshipRadii = ['1km', '2-4km', '5-7km', '7-10km', '10km+'];

        $total = 1000;

        DB::transaction(function () use (
            $total, $cities, $languages, $personalityTypes,
            $employmentStatuses, $relationshipGoals, $meetingPreferences,
            $dailyRhythms, $relationshipRadii
        ) {
            for ($i = 0; $i < $total; $i++) {
                $name = fake()->name();
                $username = Str::slug($name, '').$i;
                $gender = fake()->randomElement(['men', 'women']);
                $photoIndex = fake()->numberBetween(0, 99);

                User::create([
                    'name' => $name,
                    'username' => $username,
                    'email' => "demo{$i}.".Str::random(6).'@example.test',
                    'password' => 'password', // hashé automatiquement (cast 'hashed')
                    'email_verified_at' => now(),

                    'city' => fake()->randomElement($cities),
                    'is_single' => fake()->boolean(25),
                    'avatar' => "https://randomuser.me/api/portraits/{$gender}/{$photoIndex}.jpg",
                    'bio' => fake()->optional(0.8)->realText(160),

                    'personality_type' => fake()->optional(0.7)->randomElement($personalityTypes),
                    'birth_date' => fake()->optional(0.8)->dateTimeBetween('-60 years', '-18 years'),
                    'height_feet' => fake()->optional(0.6)->numberBetween(4, 6),
                    'height_inches' => fake()->optional(0.6)->numberBetween(0, 11),

                    'favorite_meal' => fake()->optional(0.5)->word(),
                    'favorite_restaurant' => fake()->optional(0.4)->company(),
                    'favorite_music_genre' => fake()->optional(0.5)->word(),
                    'favorite_movie' => fake()->optional(0.4)->sentence(3),
                    'favorite_activity' => fake()->optional(0.5)->word(),
                    'favorite_website' => fake()->optional(0.3)->domainName(),
                    'favorite_video_game' => fake()->optional(0.4)->word(),
                    'favorite_artist' => fake()->optional(0.4)->name(),
                    'favorite_canada_place' => fake()->optional(0.4)->city(),

                    'employment_status' => fake()->optional(0.7)
                        ->randomElements($employmentStatuses, fake()->numberBetween(1, 2)),
                    'languages' => fake()->randomElements($languages, fake()->numberBetween(1, 3)),
                    'relationship_goal' => fake()->optional(0.6)->randomElement($relationshipGoals),
                    'meeting_preference' => fake()->optional(0.6)->randomElement($meetingPreferences),
                    'daily_rhythm' => fake()->optional(0.5)
                        ->randomElements($dailyRhythms, fake()->numberBetween(1, 2)),
                    'relationship_radius' => fake()->optional(0.5)->randomElement($relationshipRadii),
                ]);
            }
        });

        $this->command->info("{$total} profils de démonstration créés.");
    }
}
