<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Phone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class AuthController extends Controller
{
    private function publicUser(User $u): array
    {
        return ['id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'phone' => $u->phone ?? '', 'emailVerified' => (bool) $u->email_verified_at];
    }

    public function register(Request $r)
    {
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|email|max:160|unique:users,email',
            'phone' => ['required', 'regex:/^03\d{9}$/', 'unique:users,phone'],
            'password' => 'required|string|min:8|max:100',
        ]);

        $u = User::create($d);
        if (Role::where('name', 'customer')->exists()) $u->assignRole('customer');
        $u->forceFill(['last_login_at' => now()])->save();

        \App\Services\GuestOrderClaim::forUser($u);
        \App\Services\EmailVerification::send($u->fresh());
        return response()->json(['token' => $u->createToken('web', ['customer'], now()->addDays((int) config('hh.customer_token_days')))->plainTextToken, 'user' => $this->publicUser($u)], 201);
    }

    public function login(Request $r)
    {
        $d = $r->validate(['identifier' => 'required|string', 'password' => 'required|string']);
        $id = trim($d['identifier']);
        $q = User::query();
        $u = str_contains($id, '@') ? $q->where('email', $id)->first() : $q->where('phone', Phone::normalize($id))->first();

        if (! $u || ! $u->is_active || ! Hash::check($d['password'], $u->password)) {
            return response()->json(['message' => 'Incorrect phone/email or password.'], 401);
        }
        $u->forceFill(['last_login_at' => now()])->save();

        \App\Services\GuestOrderClaim::forUser($u);
        return ['token' => $u->createToken('web', ['customer'], now()->addDays((int) config('hh.customer_token_days')))->plainTextToken, 'user' => $this->publicUser($u)];
    }

    public function adminLogin(Request $r)
    {
        $d = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        $u = User::query()->where('email', $d['email'])->first();

        $isStaff = $u && $u->roles()->where('name', '!=', 'customer')->exists();
        if (! $u || ! $u->is_active || ! $isStaff || ! Hash::check($d['password'], $u->password)) {
            return response()->json(['message' => 'Incorrect email or password.'], 401);
        }
        $u->forceFill(['last_login_at' => now()])->save();

        return [
            'token' => $u->createToken('admin', ['admin'], now()->addHours((int) config('hh.admin_token_hours')))->plainTextToken,
            'user' => [
                'id' => $u->id, 'name' => $u->name, 'email' => $u->email,
                'roles' => $u->getRoleNames(),
                'permissions' => $u->getAllPermissions()->pluck('name')->values(),
            ],
        ];
    }

    public function updateProfile(Request $r)
    {
        $u = $r->user();
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => ['required', 'email', 'max:160', Rule::unique('users', 'email')->ignore($u->id)],
            'phone' => ['required', 'regex:/^03\d{9}$/', Rule::unique('users', 'phone')->ignore($u->id)],
        ]);
        $emailChanged = mb_strtolower(trim((string) $d['email'])) !== mb_strtolower((string) $u->email);
        $u->update($d);
        if ($emailChanged) {
            // Naya email verified nahi: purana verification hat jata hai (warna koi doosre ke email par guest orders claim kar sakta hai)
            $u->forceFill(['email_verified_at' => null])->save();
            \App\Services\EmailVerification::send($u->fresh());
        }
        return $this->publicUser($u->fresh());
    }

    public function changePassword(Request $r)
    {
        $d = $r->validate(['current' => 'required|string', 'password' => 'required|string|min:8|max:100']);
        if (! Hash::check($d['current'], $r->user()->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }
        $r->user()->forceFill(['password' => $d['password']])->save();
        return response()->json(['message' => 'Password updated.']);
    }

    public function me(Request $r)
    {
        return $this->publicUser($r->user());
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out.']);
    }

    public function forgot(Request $r)
    {
        $r->validate(['email' => 'required|email']);
        Password::sendResetLink($r->only('email'));
        return response()->json(['message' => 'If an account exists for this email, a reset link has been sent.']);
    }

    public function reset(Request $r)
    {
        $r->validate(['email' => 'required|email', 'token' => 'required|string', 'password' => 'required|string|min:8|max:100']);
        $status = Password::reset($r->only('email', 'password', 'token'), function ($user, $password) {
            $user->forceFill(['password' => $password])->save();
            $user->tokens()->delete();
        });

        return $status === Password::PASSWORD_RESET
            ? response()->json(['message' => 'Password updated.'])
            : response()->json(['message' => 'This reset link is invalid or has expired.'], 422);
    }
}