<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SessionController extends Controller
{
    public function me(Request $r)
    {
        $u = $r->user();
        return [
            'id' => $u->id, 'name' => $u->name, 'email' => $u->email,
            'roles' => $u->getRoleNames(),
            'permissions' => $u->getAllPermissions()->pluck('name')->values(),
        ];
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out.']);
    }
}