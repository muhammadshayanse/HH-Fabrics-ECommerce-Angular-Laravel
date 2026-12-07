<?php

namespace App\Observers;

use App\Services\Notifier;
use Illuminate\Database\Eloquent\Model;

/** Contact, swatch aur wholesale: teeno ke liye ek hi observer. */
class InboxObserver
{
    public function created(Model $m): void
    {
        Notifier::inbox($m);
    }
}