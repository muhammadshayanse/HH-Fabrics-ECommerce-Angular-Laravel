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
        \Illuminate\Auth\Notifications\ResetPassword::createUrlUsing(fn ($user, string $token) => rtrim((string) config('hh.frontend_url'), '/') . '/forgot-password?token=' . $token . '&email=' . urlencode($user->email));
        \Illuminate\Http\Resources\Json\JsonResource::withoutWrapping();
        \App\Support\RateLimits::register();
        \App\Models\Order::observe(\App\Observers\OrderObserver::class);
        \App\Models\User::observe(\App\Observers\UserObserver::class);
        \App\Models\ReturnRequest::observe(\App\Observers\ReturnRequestObserver::class);
        \App\Models\VariantStock::observe(\App\Observers\VariantStockObserver::class);
        \App\Models\ContactMessage::observe(\App\Observers\InboxObserver::class);
        \App\Models\SwatchRequest::observe(\App\Observers\InboxObserver::class);
        \App\Models\WholesaleInquiry::observe(\App\Observers\InboxObserver::class);
        //
    }
}
