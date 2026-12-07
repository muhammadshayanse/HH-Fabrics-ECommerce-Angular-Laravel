<?php

return [
    'path' => env('BACKUP_PATH', dirname(base_path()) . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'backups'),
    'mysqldump' => env('MYSQLDUMP_PATH', 'mysqldump'),
    'keep_days' => (int) env('BACKUP_KEEP_DAYS', 14),
];