<?php

namespace App\Observers;

use App\Models\ReturnRequest;
use App\Services\Notifier;

class ReturnRequestObserver
{
    public function created(ReturnRequest $r): void
    {
        Notifier::returnRequested($r);
    }

    public function updated(ReturnRequest $r): void
    {
        if ($r->wasChanged('status')) { Notifier::returnDecided($r); \App\Services\CustomerNotices::returnDecided($r); }
    }
}