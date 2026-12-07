<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

class StaffController extends Controller
{
    private function allow(Request $r): void
    {
        abort_unless($r->user()->can('users.manage'), 403, 'You do not have permission to manage staff.');
    }

    private function staffQuery()
    {
        return User::query()->whereHas('roles', fn ($q) => $q->where('name', '!=', 'customer'));
    }

    private function roleNames(): array
    {
        return Role::where('name', '!=', 'customer')->pluck('name')->all();
    }

    /** Aakhri active super_admin ko hatane ya demote karne se rokta hai. */
    private function guardLastSuperAdmin(User $u, string $why): void
    {
        if (! $u->hasRole('super_admin')) return;
        $others = User::role('super_admin')->where('is_active', true)->where('id', '!=', $u->id)->count();
        if ($others === 0) {
            throw ValidationException::withMessages(['role' => "At least one active super admin must remain ($why)."]);
        }
    }

    public function index(Request $r)
    {
        $this->allow($r);
        $page = $this->staffQuery()->with('roles:id,name')->orderBy('name')->paginate(50);

        return [
            'staff' => $page->getCollection()->map(fn ($u) => $this->shape($u))->values(),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }

    public function store(Request $r)
    {
        $this->allow($r);
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|email|max:160|unique:users,email',
            'password' => ['required', 'string', \Illuminate\Validation\Rules\Password::min(8)->mixedCase()->numbers(), 'max:100'],
            'role' => ['required', Rule::in($this->roleNames())],
        ]);

        $u = User::create(['name' => $d['name'], 'email' => $d['email'], 'password' => $d['password']]);
        $u->forceFill(['is_active' => true, 'email_verified_at' => now()])->save();
        $u->syncRoles([$d['role']]);

        return response()->json($this->shape($u->fresh('roles')), 201);
    }

    public function update(Request $r, int $id)
    {
        $this->allow($r);
        $u = $this->staffQuery()->findOrFail($id);
        $d = $r->validate([
            'name' => 'sometimes|required|string|min:2|max:120',
            'role' => ['sometimes', 'required', Rule::in($this->roleNames())],
        ]);

        if (isset($d['role']) && ! $u->hasRole($d['role'])) {
            $this->guardLastSuperAdmin($u, 'cannot change its role');
            $u->syncRoles([$d['role']]);
            $u->tokens()->delete();
        }
        if (isset($d['name'])) $u->update(['name' => $d['name']]);

        return $this->shape($u->fresh('roles'));
    }

    public function setActive(Request $r, int $id)
    {
        $this->allow($r);
        $d = $r->validate(['active' => 'required|boolean']);
        $u = $this->staffQuery()->findOrFail($id);

        if (! $d['active']) {
            if ($u->id === $r->user()->id) {
                throw ValidationException::withMessages(['active' => 'You cannot deactivate your own account.']);
            }
            $this->guardLastSuperAdmin($u, 'cannot be deactivated');
        }

        $u->forceFill(['is_active' => (bool) $d['active']])->save();
        if (! $d['active']) $u->tokens()->delete();

        return $this->shape($u->fresh('roles'));
    }

    private function shape(User $u): array
    {
        return [
            'id' => $u->id, 'name' => $u->name, 'email' => $u->email,
            'role' => $u->roles->first()?->name,
            'active' => (bool) $u->is_active,
            'lastLoginAt' => $u->last_login_at?->toIso8601String(),
            'createdAt' => $u->created_at?->toIso8601String(),
        ];
    }
}