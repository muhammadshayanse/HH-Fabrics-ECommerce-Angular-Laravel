<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Auth\Notifications\ResetPassword::createUrlUsing(fn ($user, string $token) => rtrim(env('FRONTEND_URL', 'http://localhost:4200'), '/') . '/forgot-password?token=' . $token . '&email=' . urlencode($user->email));
        \Illuminate\Http\Resources\Json\JsonResource::withoutWrapping();
        //
    }
}
