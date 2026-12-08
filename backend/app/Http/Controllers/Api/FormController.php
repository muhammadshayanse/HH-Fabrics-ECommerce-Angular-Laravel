<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\StockNotification;
use App\Models\SwatchRequest;
use App\Models\WholesaleInquiry;
use App\Support\Phone;
use Illuminate\Http\Request;

class FormController extends Controller
{
    private function ok(string $msg)
    {
        return response()->json(['message' => $msg], 201);
    }

    public function contact(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:120', 'email' => 'nullable|email|max:160',
            'phone' => 'nullable|string|max:20', 'subject' => 'nullable|string|max:160',
            'message' => 'required|string|max:3000',
        ]);
        if (! empty($d['phone'])) $d['phone'] = Phone::normalize($d['phone']);
        $ref = null;
        for ($i = 0; $i < 5; $i++) {
            $try = 'MSG-' . strtoupper(\Illuminate\Support\Str::random(6));
            if (! ContactMessage::where('reference', $try)->exists()) { $ref = $try; break; }
        }
        ContactMessage::create($d + ['ip_address' => $r->ip(), 'reference' => $ref, 'user_id' => $r->user('sanctum')?->id]);
        return response()->json(['message' => 'Thank you. We will get back to you soon.', 'reference' => $ref], 201);
    }

    public function wholesale(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:120', 'business' => 'nullable|string|max:160',
            'phone' => 'required|string|max:20', 'email' => 'nullable|email|max:160',
            'city' => 'required|string|max:80', 'monthly_suits' => 'nullable|integer|min:0',
            'message' => 'nullable|string|max:3000',
        ]);
        WholesaleInquiry::create([
            'business_name' => $d['business'] ?? $d['name'], 'contact_name' => $d['name'],
            'phone' => Phone::normalize($d['phone']), 'email' => $d['email'] ?? null, 'city' => $d['city'],
            'expected_monthly_suits' => $d['monthly_suits'] ?? null, 'message' => $d['message'] ?? null,
        ]);
        return $this->ok('Enquiry received. We will contact you shortly.');
    }

    public function swatch(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:120', 'phone' => 'required|string|max:20',
            'city' => 'nullable|string|max:80', 'address' => 'required|string|max:255',
            'fabric' => 'required|string|max:2000',
        ]);
        SwatchRequest::create([
            'name' => $d['name'], 'phone' => Phone::normalize($d['phone']), 'city' => $d['city'] ?? 'Not given',
            'address_line' => $d['address'], 'requested_items' => $d['fabric'],
        ]);
        return $this->ok('Swatch request received.');
    }

    public function newsletter(Request $r)
    {
        $d = $r->validate(['contact' => 'required|string|max:160']);
        $c = trim($d['contact']);
        $isEmail = str_contains($c, '@');
        if ($isEmail && ! filter_var($c, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['message' => 'Enter a valid email or WhatsApp number.'], 422);
        }
        $c = $isEmail ? strtolower($c) : Phone::normalize($c);
        NewsletterSubscriber::firstOrCreate(['contact' => $c], [
            'contact_type' => $isEmail ? 'email' : 'phone', 'is_active' => true, 'subscribed_at' => now(),
        ]);
        return $this->ok('You are subscribed.');
    }

    public function stockNotify(Request $r)
    {
        $d = $r->validate(['variant_id' => 'required|integer|exists:product_variants,id', 'contact' => 'required|string|max:160']);
        $c = str_contains($d['contact'], '@') ? strtolower(trim($d['contact'])) : Phone::normalize($d['contact']);
        StockNotification::firstOrCreate(['variant_id' => $d['variant_id'], 'contact' => $c], ['user_id' => $r->user('sanctum')?->id]);
        return $this->ok('We will let you know when it is back in stock.');
    }
}