<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class RateLimitTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    private function codes(int $times, callable $call): array
    {
        $codes = [];
        for ($i = 0; $i < $times; $i++) $codes[] = $call()->getStatusCode();
        return $codes;
    }

    public function test_login_is_limited_per_email_but_other_emails_still_work(): void
    {
        $codes = $this->codes(6, fn () => $this->postJson('/api/v1/login', ['email' => 'a@example.com', 'password' => 'wrong-pass']));
        $this->assertNotContains(429, array_slice($codes, 0, 5));
        $this->assertSame(429, $codes[5]);

        $other = $this->postJson('/api/v1/login', ['email' => 'b@example.com', 'password' => 'wrong-pass'])->getStatusCode();
        $this->assertNotSame(429, $other);
    }

    public function test_admin_login_is_limited_per_email(): void
    {
        $codes = $this->codes(6, fn () => $this->postJson('/api/v1/admin/login', ['email' => 'staff@example.com', 'password' => 'wrong-pass']));
        $this->assertNotContains(429, array_slice($codes, 0, 5));
        $this->assertSame(429, $codes[5]);
    }

    public function test_forgot_password_is_limited_per_email(): void
    {
        $codes = $this->codes(4, fn () => $this->postJson('/api/v1/forgot-password', ['email' => 'someone@example.com']));
        $this->assertNotContains(429, array_slice($codes, 0, 3));
        $this->assertSame(429, $codes[3]);
    }

    public function test_tracking_is_limited_per_order_number(): void
    {
        $codes = $this->codes(6, fn () => $this->getJson('/api/v1/track-order?order_no=HH-2026-9999&phone=03001234567'));
        $this->assertNotContains(429, array_slice($codes, 0, 5));
        $this->assertSame(429, $codes[5]);
    }

    public function test_public_forms_are_limited(): void
    {
        $codes = $this->codes(6, fn () => $this->postJson('/api/v1/contact', ['name' => 'Ali', 'message' => 'Hello there']));
        $this->assertNotContains(429, array_slice($codes, 0, 5));
        $this->assertSame(429, $codes[5]);
    }
}