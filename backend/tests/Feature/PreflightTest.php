<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PreflightTest extends TestCase
{
    use RefreshDatabase;

    public function test_preflight_fails_on_a_local_setup(): void
    {
        config(['app.env' => 'local', 'app.debug' => true]);
        $this->artisan('hh:preflight')->assertExitCode(1);
    }

    public function test_preflight_passes_with_production_settings(): void
    {
        config([
            'app.env' => 'production',
            'app.debug' => false,
            'app.url' => 'https://api.hhfabrics.pk',
            'app.key' => 'base64:' . base64_encode(str_repeat('a', 32)),
            'mail.default' => 'smtp',
            'mail.from.address' => 'orders@hhfabrics.pk',
            'queue.default' => 'database',
            'cors.allowed_origins' => ['https://hhfabrics.pk'],
            'hh.frontend_url' => 'https://hhfabrics.pk',
        ]);
        $this->artisan('hh:preflight')->assertExitCode(0);
    }
}