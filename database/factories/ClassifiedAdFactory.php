<?php

namespace Database\Factories;

use App\Models\ClassifiedAd;
use App\Models\User;
use App\Support\ClassifiedAdCategories;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ClassifiedAd>
 */
class ClassifiedAdFactory extends Factory
{
    protected $model = ClassifiedAd::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(3),
            'category' => fake()->randomElement(ClassifiedAdCategories::keys()),
            'description' => fake()->optional()->paragraph(),
        ];
    }
}
