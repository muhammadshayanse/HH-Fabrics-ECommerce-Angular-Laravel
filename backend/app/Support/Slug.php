<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class Slug
{
    /** Unique slug (soft-deleted rows bhi ginti mein, kyunke DB unique index unhein bhi dekhta hai). */
    public static function unique(string $base, string $table, array $scope = []): string
    {
        $slug = Str::slug($base) ?: 'item';
        $try = $slug;
        $n = 1;
        while (DB::table($table)->where($scope)->where('slug', $try)->exists()) {
            $try = $slug . '-' . (++$n);
        }
        return $try;
    }
}