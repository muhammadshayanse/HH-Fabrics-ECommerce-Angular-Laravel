<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\PersonalAccessToken;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_token_expires_in_about_30_days(): void
    {
        User::create(['name' => 'Cust Omer', 'email' => 'c@t.test', 'password' => 'secret123']);
        $this->postJson('/api/v1/login', ['identifier' => 'c@t.test', 'password' => 'secret123'])->assertOk();

        $exp = PersonalAccessToken::latest('id')->first()->expires_at;
        $this->assertNotNull($exp);
        $this->assertTrue($exp->between(now()->addDays(29), now()->addDays(31)));
    }

    public function test_admin_token_expires_in_about_12_hours(): void
    {
        Role::findOrCreate('support', 'web');
        $u = User::create(['name' => 'Staff Er', 'email' => 's@t.test', 'password' => 'Secret123']);
        $u->assignRole('support');
        $this->postJson('/api/v1/admin/login', ['email' => 's@t.test', 'password' => 'Secret123'])->assertOk();

        $exp = PersonalAccessToken::latest('id')->first()->expires_at;
        $this->assertNotNull($exp);
        $this->assertTrue($exp->between(now()->addHours(11), now()->addHours(13)));
    }

    public function test_an_expired_token_is_refused(): void
    {
        $u = User::create(['name' => 'Old Token', 'email' => 'o@t.test', 'password' => 'secret123']);
        $plain = $u->createToken('web', ['customer'], now()->subMinute())->plainTextToken;

        $this->getJson('/api/v1/me', ['Authorization' => 'Bearer ' . $plain])->assertStatus(401);
    }

    public function test_reset_link_uses_the_configured_frontend_url(): void
    {
        config(['hh.frontend_url' => 'https://hhfabrics.pk']);
        Notification::fake();
        $u = User::create(['name' => 'Reset Me', 'email' => 'reset@t.test', 'password' => 'secret123']);

        $this->postJson('/api/v1/forgot-password', ['email' => 'reset@t.test'])->assertOk();

        Notification::assertSentTo($u, ResetPassword::class, function ($n) use ($u) {
            return str_starts_with($n->toMail($u)->actionUrl, 'https://hhfabrics.pk/forgot-password?token=');
        });
    }
}