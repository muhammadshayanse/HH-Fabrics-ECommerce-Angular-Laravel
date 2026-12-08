<?php

namespace App\Observers;

use App\Models\User;
use App\Services\GuestOrderClaim;

class UserObserver
{
    /** Email (ya phone) verify hote hi purane guest orders judein. */
    public function updated(User $u): void
    {
        if ($u->wasChanged('email_verified_at') || $u->wasChanged('phone_verified_at')) {
            GuestOrderClaim::forUser($u);
        }
    }
}