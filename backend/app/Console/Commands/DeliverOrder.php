<?php

namespace App\Console\Commands;

use App\Models\Order;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class DeliverOrder extends Command
{
    protected $signature = 'hh:deliver {order : Order number, e.g. HH-2026-0001} {--days=0 : Pretend it was delivered N days ago}';
    protected $description = 'DEV ONLY: mark an order as delivered (to test returns and reviews). Admin API will replace this.';

    public function handle(): int
    {
        if (app()->isProduction()) {
            $this->error('Not allowed in production.');
            return self::FAILURE;
        }
        $o = Order::where('order_number', $this->argument('order'))->first();
        if (! $o) {
            $this->error('Order not found.');
            return self::FAILURE;
        }

        $from = $o->order_status;
        $o->update(['order_status' => 'delivered', 'delivered_at' => now()->subDays((int) $this->option('days'))]);
        DB::table('order_status_histories')->insert([
            'order_id' => $o->id, 'from_status' => $from, 'to_status' => 'delivered', 'kind' => 'order',
            'note' => 'Marked delivered (dev command)', 'changed_by' => null, 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->info("{$o->order_number}: {$from} -> delivered ({$this->option('days')} day(s) ago)");
        return self::SUCCESS;
    }
}