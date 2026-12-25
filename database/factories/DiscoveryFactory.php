<?php

namespace Database\Factories;

use App\Models\Discovery;
use App\Models\User;
use App\Support\DiscoveryCategories;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Discovery>
 */
class DiscoveryFactory extends Factory
{
    protected $model = Discovery::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(3),
            'category' => fake()->randomElement(DiscoveryCategories::keys()),
            'description' => fake()->optional()->paragraph(),
        ];
    }
}
