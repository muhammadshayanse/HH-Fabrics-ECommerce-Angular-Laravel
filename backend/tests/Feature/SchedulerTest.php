<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class SchedulerTest extends TestCase
{
    use RefreshDatabase;

    public function test_prune_reservations_command_runs(): void
    {
        $this->artisan('hh:prune-reservations')->assertExitCode(0);
    }

    public function test_expected_tasks_are_scheduled(): void
    {
        Artisan::call('schedule:list');
        $out = Artisan::output();
        $this->assertStringContainsString('hh:prune-reservations', $out);
        $this->assertStringContainsString('queue:prune-failed', $out);
        $this->assertStringContainsString('sanctum:prune-expired', $out);
    }
}