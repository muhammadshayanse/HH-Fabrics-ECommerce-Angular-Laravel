<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class Audit
{
    /** Sensitive admin kaam ka record (audit_logs table). */
    public static function log(?User $by, string $action, string $type, int $id, $old = null, $new = null): void
    {
        $r = request();
        DB::table('audit_logs')->insert([
            'user_id' => $by?->id, 'action' => $action, 'auditable_type' => $type, 'auditable_id' => $id,
            'old_values' => $old === null ? null : json_encode($old),
            'new_values' => $new === null ? null : json_encode($new),
            'ip_address' => $r?->ip(),
            'user_agent' => $r ? mb_substr((string) $r->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }
}