<?php

namespace Tests;

use Illuminate\Foundation\Testing\RefreshDatabase;

/** Har DB test isse extend kare: dev database par chalne se pehle hi rok deta hai. */
abstract class DatabaseTestCase extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        $db = config('database.connections.' . config('database.default') . '.database');
        if ($db !== 'hh_fabrics_test') {
            throw new \RuntimeException("Refusing to run: tests must use hh_fabrics_test, but the database is '{$db}'.");
        }
    }
}