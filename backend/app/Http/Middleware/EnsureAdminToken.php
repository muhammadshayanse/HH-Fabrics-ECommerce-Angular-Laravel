<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Admin routes: token mein "admin" ability ho aur user staff (customer ke ilawa koi role) ho. */
class EnsureAdminToken
{
    public function handle(Request $request, Closure $next)
    {
        $u = $request->user();
        if (! $u || ! $u->tokenCan('admin') || ! $u->roles()->where('name', '!=', 'customer')->exists()) {
            abort(403, 'Admin access only.');
        }
        return $next($request);
    }
}