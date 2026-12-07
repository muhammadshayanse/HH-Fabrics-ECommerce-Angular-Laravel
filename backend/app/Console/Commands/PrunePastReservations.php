<?php

namespace App\Console\Commands;

use App\Models\StockReservation;
use Illuminate\Console\Command;

class PrunePastReservations extends Command
{
    protected $signature = 'hh:prune-reservations';
    protected $description = 'Delete stock reservations that expired more than a day ago.';

    public function handle(): int
    {
        $n = StockReservation::where('expires_at', '<', now()->subDay())->delete();
        $this->info("Pruned {$n} expired reservation(s).");
        return self::SUCCESS;
    }
}