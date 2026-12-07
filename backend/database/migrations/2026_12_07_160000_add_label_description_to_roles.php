<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function table(): string
    {
        return config('permission.table_names.roles', 'roles');
    }

    public function up(): void
    {
        Schema::table($this->table(), function (Blueprint $t) {
            if (! Schema::hasColumn($this->table(), 'label')) $t->string('label', 60)->nullable()->after('name');
            if (! Schema::hasColumn($this->table(), 'description')) $t->string('description', 255)->nullable()->after('label');
        });
    }

    public function down(): void
    {
        foreach (['label', 'description'] as $c) {
            if (Schema::hasColumn($this->table(), $c)) Schema::table($this->table(), fn (Blueprint $t) => $t->dropColumn($c));
        }
    }
};