<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\User;
use App\Support\CanadaCities;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    protected $model = Event::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(4),
            'description' => fake()->optional()->paragraph(),
            'city' => fake()->randomElement(CanadaCities::list()),
            'location' => fake()->optional()->streetAddress(),
            'starts_at' => fake()->dateTimeBetween('now', '+2 months'),
        ];
    }
}
