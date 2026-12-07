<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class PreflightCheck extends Command
{
    protected $signature = 'hh:preflight';
    protected $description = 'Production launch checks: shows OK / WARN / FAIL for the current configuration.';

    private int $fails = 0;
    private int $warns = 0;

    public function handle(): int
    {
        $this->line('HH Fabrics preflight (production server par `php artisan config:cache` ke baad chalayen)');

        $origins = collect((array) config('cors.allowed_origins', []));
        $conn = (string) config('database.default');

        $this->row(config('app.env') === 'production', 'APP_ENV=production', 'abhi "' . config('app.env') . '" hai');
        $this->row(config('app.debug') === false, 'APP_DEBUG=false', 'debug on hai (errors mein secrets dikh sakte hain)');
        $this->row(str_starts_with((string) config('app.url'), 'https://'), 'APP_URL https hai', 'APP_URL=' . config('app.url'));
        $this->row(str_starts_with((string) config('hh.frontend_url'), 'https://') && ! str_contains((string) config('hh.frontend_url'), 'localhost'), 'FRONTEND_URL asli https domain (reset links)', 'FRONTEND_URL=' . config('hh.frontend_url'));
        $this->row(! empty(config('app.key')), 'APP_KEY set hai', 'APP_KEY khali hai');
        $this->row(! in_array(config('mail.default'), ['log', 'array'], true), 'Asli mail service', 'MAIL_MAILER=' . config('mail.default') . ' (emails sirf log mein jayengi)');
        $this->row(! str_contains((string) config('mail.from.address'), 'example.com'), 'MAIL_FROM_ADDRESS asli domain ka', 'abhi ' . config('mail.from.address'));
        $this->row(config('queue.default') !== 'sync', 'Queue sync nahi', 'QUEUE_CONNECTION=sync (queue worker nahi chalega)');
        $this->row($origins->isNotEmpty() && ! $origins->contains(fn ($o) => str_contains($o, 'localhost') || str_contains($o, '127.0.0.1')), 'CORS_ORIGINS mein localhost nahi', 'allowlist: ' . $origins->implode(', '));
        $this->row($origins->isNotEmpty() && $origins->every(fn ($o) => str_starts_with($o, 'https://')), 'CORS_ORIGINS sab https', 'http origins maujood hain', 'WARN');
        $this->row(config('database.connections.' . $conn . '.username') !== 'root', 'DB user root nahi', 'DB_USERNAME=root', 'WARN');
        $this->row(! in_array(config('logging.channels.single.level'), ['debug', 'info'], true), 'LOG_LEVEL warning ya us se oopar', 'LOG_LEVEL=' . config('logging.channels.single.level'), 'WARN');

        $mysqldump = (string) config('backup.mysqldump');
        $this->row(! str_contains($mysqldump, DIRECTORY_SEPARATOR) || is_file($mysqldump), 'mysqldump path theek', 'file nahi mili: ' . $mysqldump, 'WARN');

        try {
            $hasDefault = DB::table('users')->where('email', 'admin@hhfabrics.pk')->exists();
        } catch (\Throwable $e) {
            $hasDefault = false;
        }
        $this->row(! $hasDefault, 'Default admin (admin@hhfabrics.pk) maujood nahi', 'abhi maujood hai: asli owner bana kar isay band karein ya email/password badlein', 'WARN');

        $this->newLine();
        $this->line("FAIL: {$this->fails}   WARN: {$this->warns}");
        return $this->fails > 0 ? self::FAILURE : self::SUCCESS;
    }

    private function row(bool $ok, string $label, string $problem, string $level = 'FAIL'): void
    {
        if ($ok) {
            $this->line('  OK    ' . $label);
            return;
        }
        if ($level === 'FAIL') {
            $this->fails++;
            $this->line('  FAIL  ' . $label . '  ->  ' . $problem);
        } else {
            $this->warns++;
            $this->line('  WARN  ' . $label . '  ->  ' . $problem);
        }
    }
}