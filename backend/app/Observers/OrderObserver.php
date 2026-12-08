<?php

namespace App\Observers;

use App\Models\Order;
use App\Services\Notifier;

class OrderObserver
{
    public function created(Order $o): void
    {
        Notifier::orderPlaced($o);
    }

    public function updated(Order $o): void
    {
        if ($o->wasChanged('order_status')) { Notifier::orderStatus($o); \App\Services\CustomerNotices::orderStatus($o); }
        if ($o->wasChanged('payment_status')) Notifier::orderPayment($o);
    }
}