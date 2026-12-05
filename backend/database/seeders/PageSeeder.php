<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $pages = [
            ['shipping', 'Shipping policy', true, "Standard delivery costs Rs. 250 and takes 3 to 5 working days.\nExpress delivery costs Rs. 450 and takes 1 to 2 working days.\nDelivery is free on orders above Rs. 6,000.\nYou will get a confirmation on WhatsApp once your order is dispatched."],
            ['returns', 'Exchange policy', true, "Exchange is possible within 7 days of delivery.\nThe fabric must be uncut and in its original condition.\nStart a request from My Orders or message us on WhatsApp."],
            ['faq', 'Frequently asked questions', true, "A suit is 4.5 metres. A double suit is 9 metres at double the price.\nPayments: Cash on Delivery, Bank Transfer (IBFT), Easypaisa and JazzCash.\nExchange within 7 days, uncut fabric only."],
            ['privacy', 'Privacy policy', false, 'Draft. Final text to be added before launch.'],
            ['terms', 'Terms of service', false, 'Draft. Final text to be added before launch.'],
        ];
        foreach ($pages as [$slug, $title, $published, $body]) {
            DB::table('pages')->updateOrInsert(
                ['slug' => $slug],
                ['title' => $title, 'body' => $body, 'is_published' => $published, 'created_at' => $now, 'updated_at' => $now]
            );
        }
    }
}