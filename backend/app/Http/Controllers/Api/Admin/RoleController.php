<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleController extends Controller
{
    private const SYSTEM = ['super_admin', 'manager', 'staff', 'support', 'customer'];

    private function allow(Request $r): void
    {
        abort_unless($r->user()->can('users.manage'), 403, 'You do not have permission to manage staff.');
    }

    private function permNames(): array
    {
        return Permission::orderBy('name')->pluck('name')->all();
    }

    private function find(string $name): Role
    {
        return Role::where('name', $name)->where('name', '!=', 'customer')->with('permissions:id,name')->firstOrFail();
    }

    private function shape(Role $x): array
    {
        return [
            'name' => $x->name,
            'label' => ($x->label ?? null) ?: ucwords(str_replace('_', ' ', $x->name)),
            'description' => $x->description ?? '',
            'locked' => $x->name === 'super_admin',
            'system' => in_array($x->name, self::SYSTEM, true),
            'users' => User::role($x->name)->count(),
            'permissions' => $x->permissions->pluck('name')->sort()->values(),
        ];
    }

    public function index(Request $r)
    {
        $this->allow($r);
        $roles = Role::where('name', '!=', 'customer')->with('permissions:id,name')->orderBy('id')->get();

        return [
            'roles' => $roles->map(fn ($x) => $this->shape($x))->values(),
            'permissions' => Permission::orderBy('name')->pluck('name')->values(),
        ];
    }

    public function store(Request $r)
    {
        $this->allow($r);
        $d = $r->validate([
            'label' => 'required|string|min:3|max:60',
            'description' => 'nullable|string|max:255',
            'permissions' => 'sometimes|array',
            'permissions.*' => ['string', Rule::in($this->permNames())],
        ]);

        $name = Str::slug($d['label'], '_');
        if ($name === '' || in_array($name, self::SYSTEM, true) || Role::where('name', $name)->exists()) {
            throw ValidationException::withMessages(['label' => 'A role with this name already exists.']);
        }

        $role = Role::create(['name' => $name, 'guard_name' => 'web']);
        $role->forceFill(['label' => trim($d['label']), 'description' => $d['description'] ?? null])->save();
        $role->syncPermissions($d['permissions'] ?? []);
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Audit::log($r->user(), 'role.create', 'role', $role->id, [], ['name' => $name, 'permissions' => count($d['permissions'] ?? [])]);
        return response()->json($this->shape($this->find($name)), 201);
    }

    public function update(Request $r, string $name)
    {
        $this->allow($r);
        $role = $this->find($name);
        if ($role->name === 'super_admin') {
            throw ValidationException::withMessages(['role' => 'The Owner role always has full access.']);
        }

        $d = $r->validate([
            'label' => 'sometimes|required|string|min:3|max:60',
            'description' => 'sometimes|nullable|string|max:255',
            'permissions' => 'sometimes|array',
            'permissions.*' => ['string', Rule::in($this->permNames())],
        ]);
        if ($d === []) return $this->shape($role);

        $old = ['label' => $role->label, 'permissions' => $role->permissions->pluck('name')->sort()->values()->all()];

        if (array_key_exists('label', $d)) $role->label = trim($d['label']);
        if (array_key_exists('description', $d)) $role->description = $d['description'];
        $role->save();
        if (array_key_exists('permissions', $d)) $role->syncPermissions($d['permissions']);
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $fresh = $this->find($name);
        Audit::log($r->user(), 'role.update', 'role', $role->id, $old, ['label' => $fresh->label, 'permissions' => $fresh->permissions->pluck('name')->sort()->values()->all()]);
        return $this->shape($fresh);
    }

    public function destroy(Request $r, string $name)
    {
        $this->allow($r);
        $role = $this->find($name);

        if (in_array($role->name, self::SYSTEM, true)) {
            throw ValidationException::withMessages(['role' => 'System roles cannot be deleted.']);
        }
        if (User::role($role->name)->count() > 0) {
            throw ValidationException::withMessages(['role' => 'Some staff still use this role. Move them to another role first.']);
        }

        $id = $role->id;
        $role->delete();
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Audit::log($r->user(), 'role.delete', 'role', $id, ['name' => $name], []);
        return response()->noContent();
    }
}