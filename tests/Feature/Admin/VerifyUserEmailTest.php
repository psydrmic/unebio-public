<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VerifyUserEmailTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manually_verify_a_user_email(): void
    {
        config(['admin.email' => 'admin@example.com']);
        $admin = User::factory()->create(['email' => 'admin@example.com']);
        $user = User::factory()->unverified()->create();

        $this->actingAs($admin)
            ->post("/admin/users/{$user->id}/verify-email")
            ->assertRedirect();

        $this->assertTrue($user->fresh()->hasVerifiedEmail());
    }

    public function test_non_admin_cannot_verify_a_user_email(): void
    {
        config(['admin.email' => 'admin@example.com']);
        $member = User::factory()->create();
        $user = User::factory()->unverified()->create();

        $this->actingAs($member)
            ->post("/admin/users/{$user->id}/verify-email")
            ->assertForbidden();

        $this->assertFalse($user->fresh()->hasVerifiedEmail());
    }
}
