<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Symfony\Component\Process\Process;

class BackupRun extends Command
{
    protected $signature = 'hh:backup {--keep= : Days to keep old backups}';
    protected $description = 'Dump the database (gzip) and zip uploaded files into the backup folder.';

    public function handle(): int
    {
        $dir = (string) config('backup.path');
        if (! is_dir($dir) && ! @mkdir($dir, 0775, true)) {
            $this->error("Cannot create backup folder: {$dir}");
            return self::FAILURE;
        }
        $keep = (int) ($this->option('keep') ?: config('backup.keep_days'));
        $stamp = now()->format('Ymd_His');
        $sql = $dir . DIRECTORY_SEPARATOR . "db_{$stamp}.sql";
        $gz = $sql . '.gz';

        $c = config('database.connections.' . config('database.default'));
        try {
            $p = new Process([
                (string) config('backup.mysqldump'),
                '--single-transaction', '--routines', '--no-tablespaces',
                '--host=' . $c['host'], '--port=' . $c['port'], '--user=' . $c['username'],
                '--result-file=' . $sql, $c['database'],
            ], null, ['MYSQL_PWD' => (string) $c['password']], null, 900);
            $p->run();
            $okRun = $p->isSuccessful();
            $err = trim($p->getErrorOutput());
        } catch (\Throwable $e) {
            $okRun = false;
            $err = $e->getMessage();
        }
        if (! $okRun || ! is_file($sql) || filesize($sql) < 100) {
            @unlink($sql);
            $this->error('Database dump failed. ' . $err);
            return self::FAILURE;
        }

        $in = fopen($sql, 'rb');
        $out = gzopen($gz, 'wb9');
        while (! feof($in)) gzwrite($out, fread($in, 1048576));
        fclose($in);
        gzclose($out);
        unlink($sql);
        $this->info('Database backup: ' . basename($gz) . ' (' . round(filesize($gz) / 1024) . ' KB)');

        if (class_exists(\ZipArchive::class)) {
            $zipPath = $dir . DIRECTORY_SEPARATOR . "uploads_{$stamp}.zip";
            $zip = new \ZipArchive();
            if ($zip->open($zipPath, \ZipArchive::CREATE) === true) {
                $n = 0;
                foreach (['private', 'public'] as $sub) {
                    $base = storage_path('app' . DIRECTORY_SEPARATOR . $sub);
                    if (! is_dir($base)) continue;
                    $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($base, \FilesystemIterator::SKIP_DOTS));
                    foreach ($it as $f) {
                        if ($f->isFile() && $f->getFilename() !== '.gitignore') {
                            $zip->addFile($f->getPathname(), $sub . '/' . str_replace('\\', '/', substr($f->getPathname(), strlen($base) + 1)));
                            $n++;
                        }
                    }
                }
                $zip->close();
                $this->info($n > 0 ? "Uploads backup: " . basename($zipPath) . " ({$n} files)" : 'No uploaded files to back up.');
            }
        } else {
            $this->warn('PHP zip extension missing: uploads were NOT backed up.');
        }

        $limit = now()->subDays($keep)->getTimestamp();
        foreach (array_merge(glob($dir . DIRECTORY_SEPARATOR . 'db_*') ?: [], glob($dir . DIRECTORY_SEPARATOR . 'uploads_*') ?: []) as $f) {
            if (is_file($f) && filemtime($f) < $limit) @unlink($f);
        }
        return self::SUCCESS;
    }
}