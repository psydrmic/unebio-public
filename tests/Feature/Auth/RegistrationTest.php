<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::registration());
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'render_token' => Crypt::encryptString((string) now()->subSeconds(5)->timestamp),
        ], $overrides);
    }

    public function test_registration_screen_can_be_rendered()
    {
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_new_users_can_register()
    {
        $response = $this->post(route('register.store'), $this->validPayload());

        $this->assertAuthenticated();
        $response->assertRedirect('/dashboard');
    }

    public function test_registration_sends_an_email_verification_notification(): void
    {
        Notification::fake();

        $this->post(route('register.store'), $this->validPayload());

        Notification::assertSentTo(
            User::where('email', 'test@example.com')->firstOrFail(),
            VerifyEmail::class,
        );
    }

    public function test_registration_fails_when_the_honeypot_field_is_filled(): void
    {
        $response = $this->post(route('register.store'), $this->validPayload([
            'verify_hp' => 'a-bot-filled-this',
        ]));

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }

    public function test_registration_fails_when_submitted_too_fast_to_be_human(): void
    {
        $response = $this->post(route('register.store'), $this->validPayload([
            'render_token' => Crypt::encryptString((string) now()->timestamp),
        ]));

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }

    public function test_registration_fails_with_a_missing_or_tampered_render_token(): void
    {
        $response = $this->post(route('register.store'), $this->validPayload([
            'render_token' => 'not-a-valid-encrypted-token',
        ]));

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_registration_is_rate_limited_per_ip(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post(route('register.store'), $this->validPayload([
                'email' => "test{$i}@example.com",
            ]));
        }

        $response = $this->post(route('register.store'), $this->validPayload([
            'email' => 'one-too-many@example.com',
        ]));

        $response->assertStatus(429);
    }
}
