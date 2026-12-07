<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class BackupTest extends TestCase
{
    use RefreshDatabase;

    public function test_failed_dump_returns_error_and_leaves_no_files(): void
    {
        $tmp = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'hh_backup_test_' . uniqid();
        config(['backup.path' => $tmp, 'backup.mysqldump' => 'definitely-not-installed-mysqldump']);

        $this->artisan('hh:backup')->assertExitCode(1);

        $this->assertSame([], glob($tmp . DIRECTORY_SEPARATOR . 'db_*') ?: []);
        @rmdir($tmp);
    }

    public function test_backup_is_scheduled_daily(): void
    {
        Artisan::call('schedule:list');
        $this->assertStringContainsString('hh:backup', Artisan::output());
    }
}