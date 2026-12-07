<?php

namespace App\Observers;

use App\Models\VariantStock;
use App\Services\Notifier;
use App\Support\Shop;

class VariantStockObserver
{
    public function updated(VariantStock $s): void
    {
        if (! $s->wasChanged('quantity_suits')) return;
        $old = (int) $s->getOriginal('quantity_suits');
        $new = (int) $s->quantity_suits;
        if ($new >= $old) return;

        $threshold = Shop::int('stock.low_threshold', 5);
        $total = (int) VariantStock::where('variant_id', $s->variant_id)->sum('quantity_suits');
        $before = $total + ($old - $new);
        if ($before > $threshold && $total <= $threshold) Notifier::lowStock((int) $s->variant_id);
    }
}