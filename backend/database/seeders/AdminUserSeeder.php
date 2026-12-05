<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('SEED_ADMIN_EMAIL', 'admin@hhfabrics.pk');
        $password = env('SEED_ADMIN_PASSWORD');

        if (!$password) {
            throw new \RuntimeException('.env mein SEED_ADMIN_PASSWORD set karein.');
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            ['name' => 'HH Admin', 'password' => $password, 'is_active' => true]
        );
        $user->forceFill(['email_verified_at' => now()])->save();
        $user->syncRoles(['super_admin']);
    }
}