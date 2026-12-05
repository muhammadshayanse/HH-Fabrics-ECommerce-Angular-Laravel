<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index(Request $r)
    {
        abort_unless($r->user()->can('users.manage'), 403, 'You do not have permission to manage staff.');

        $roles = Role::where('name', '!=', 'customer')->with('permissions:id,name')->orderBy('id')->get();

        return [
            'roles' => $roles->map(fn ($x) => [
                'name' => $x->name,
                'users' => User::role($x->name)->count(),
                'permissions' => $x->permissions->pluck('name')->sort()->values(),
            ])->values(),
            'permissions' => Permission::orderBy('name')->pluck('name')->values(),
        ];
    }
}