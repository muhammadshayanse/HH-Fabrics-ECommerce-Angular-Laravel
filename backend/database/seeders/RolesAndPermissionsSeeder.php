<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'dashboard.view',
            'orders.view', 'orders.manage',
            'payments.verify',
            'products.manage', 'categories.manage',
            'inventory.view', 'inventory.adjust',
            'customers.view', 'customers.manage',
            'returns.manage', 'reviews.moderate',
            'shipments.manage', 'coupons.manage',
            'content.manage', 'inquiries.view',
            'reports.view', 'audit.view',
            'settings.manage', 'users.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $roles = [
            'super_admin' => $permissions,
            'manager' => array_values(array_diff($permissions, ['users.manage', 'settings.manage'])),
            'staff' => ['dashboard.view', 'orders.view', 'orders.manage', 'inventory.view', 'shipments.manage', 'customers.view'],
            'support' => ['dashboard.view', 'orders.view', 'customers.view', 'returns.manage', 'reviews.moderate', 'inquiries.view'],
            'customer' => [],
        ];

        foreach ($roles as $name => $list) {
            $role = Role::findOrCreate($name, 'web');
            $role->syncPermissions($list);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
