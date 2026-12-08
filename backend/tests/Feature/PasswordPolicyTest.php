<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasswordPolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_needs_at_least_8_characters(): void
    {
        $base = ['name' => 'Short Pw', 'email' => 'sp@t.test', 'phone' => '03001234567'];

        $this->postJson('/api/v1/register', $base + ['password' => '1234567'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/register', $base + ['password' => '12345678'])
            ->assertJsonMissingValidationErrors(['password']);
    }

    public function test_reset_password_needs_at_least_8_characters(): void
    {
        $this->postJson('/api/v1/reset-password', ['email' => 'a@t.test', 'token' => 'x', 'password' => '1234567'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }
}