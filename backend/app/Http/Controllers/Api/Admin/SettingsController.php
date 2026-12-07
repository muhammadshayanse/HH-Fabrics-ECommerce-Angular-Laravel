<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SettingsController extends Controller
{
    /** key => [label, manual (account number chahiye)] */
    private const PAY = [
        'cod' => ['Cash on Delivery', false],
        'ibft' => ['Bank Transfer (IBFT)', true],
        'easypaisa' => ['Easypaisa', true],
        'jazzcash' => ['JazzCash', true],
    ];

    /** key => [label, hint, locked] */
    private const NOTIFS = [
        'newOrder' => ['New order', 'Email when an order is placed.', false],
        'proof' => ['Payment proof uploaded', 'Email when a customer uploads proof to verify.', false],
        'lowStock' => ['Low stock', 'Email when a colour drops below the limit below.', false],
        'message' => ['New contact or swatch message', '', false],
        'returnReq' => ['New return request', '', false],
        'whatsapp' => ['WhatsApp notifications', 'Needs an approved WhatsApp Business provider. Not available yet.', true],
    ];

    private const DEFAULT_ADDRESS = 'Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi';

    private function can(Request $r): void
    {
        abort_unless($r->user()->can('settings.manage'), 403, 'You do not have permission to change settings.');
    }

    private function str(array $s, string $k, string $d = ''): string
    {
        return isset($s[$k]) ? (string) $s[$k] : $d;
    }

    private function int(array $s, string $k, int $d): int
    {
        return (isset($s[$k]) && is_numeric($s[$k])) ? (int) $s[$k] : $d;
    }

    private function bool(array $s, string $k, bool $d): bool
    {
        return (isset($s[$k]) && trim((string) $s[$k]) !== '') ? filter_var($s[$k], FILTER_VALIDATE_BOOLEAN) : $d;
    }

    private function rules(array $s): array
    {
        $r = json_decode($this->str($s, 'notify.private_rules', '{}'), true);
        return is_array($r) ? $r : [];
    }

    private function shape(): array
    {
        $s = DB::table('settings')->pluck('value', 'key')->all();

        $enabled = json_decode($this->str($s, 'payments.enabled', ''), true);
        if (! is_array($enabled)) $enabled = array_keys(self::PAY);

        $payments = [];
        foreach (self::PAY as $key => [$label, $manual]) {
            $payments[] = [
                'key' => $key, 'label' => $label, 'enabled' => in_array($key, $enabled, true), 'manual' => $manual,
                'accountTitle' => $this->str($s, "payments.{$key}_title"), 'accountNo' => $this->str($s, "payments.{$key}_account"),
            ];
        }

        $rules = $this->rules($s);
        $notifs = [];
        foreach (self::NOTIFS as $key => [$label, $hint, $locked]) {
            $notifs[] = [
                'key' => $key, 'label' => $label, 'hint' => $hint, 'locked' => $locked,
                'enabled' => $locked ? false : (bool) ($rules[$key] ?? true),
            ];
        }

        return [
            'store' => [
                'name' => $this->str($s, 'store.name', 'HH Fabrics'),
                'tagline' => $this->str($s, 'store.tagline', 'Unstitched Suiting'),
                'phone' => $this->str($s, 'store.phone'),
                'whatsapp' => $this->str($s, 'store.whatsapp'),
                'email' => $this->str($s, 'store.email'),
                'address' => $this->str($s, 'store.address', self::DEFAULT_ADDRESS),
                'hours' => $this->str($s, 'store.hours'),
            ],
            'delivery' => [
                'freeAbove' => $this->int($s, 'delivery.free_above', (int) config('shop.free_delivery_above')),
                'standard' => $this->int($s, 'delivery.standard_fee', (int) config('shop.fees.standard')),
                'express' => $this->int($s, 'delivery.express_fee', (int) config('shop.fees.express')),
                'expressFree' => $this->bool($s, 'delivery.free_applies_to_express', false),
                'standardDays' => $this->str($s, 'delivery.standard_days', '3-5'),
                'expressDays' => $this->str($s, 'delivery.express_days', '1-2'),
            ],
            'payments' => $payments,
            'notifs' => $notifs,
            'lowStockAt' => $this->int($s, 'stock.low_threshold', 5),
        ];
    }

    private function put(string $key, string $value, string $type, string $group): void
    {
        $data = ['value' => $value, 'type' => $type, 'group' => $group, 'updated_at' => now()];
        if (DB::table('settings')->where('key', $key)->exists()) {
            DB::table('settings')->where('key', $key)->update($data);
        } else {
            DB::table('settings')->insert($data + ['key' => $key, 'created_at' => now()]);
        }
    }

    public function show(Request $r)
    {
        $this->can($r);
        return $this->shape();
    }

    public function update(Request $r)
    {
        $this->can($r);
        $d = $r->validate([
            'store' => 'required|array',
            'store.name' => 'required|string|max:80',
            'store.tagline' => 'sometimes|nullable|string|max:120',
            'store.phone' => ['nullable', 'string', 'regex:/^[0-9+\-\s]{10,16}$/'],
            'store.whatsapp' => ['sometimes', 'nullable', 'string', 'regex:/^[0-9]{10,15}$/'],
            'store.email' => 'nullable|email|max:160',
            'store.address' => 'required|string|max:255',
            'store.hours' => 'sometimes|nullable|string|max:120',
            'delivery' => 'required|array',
            'delivery.freeAbove' => 'required|integer|min:1|max:10000000',
            'delivery.standard' => 'required|integer|min:0|max:100000',
            'delivery.express' => 'required|integer|min:0|max:100000',
            'delivery.expressFree' => 'required|boolean',
            'delivery.standardDays' => 'sometimes|nullable|string|max:20',
            'delivery.expressDays' => 'sometimes|nullable|string|max:20',
            'lowStockAt' => 'required|integer|min:0|max:100000',
            'payments' => 'required|array',
            'payments.*.key' => ['required', Rule::in(array_keys(self::PAY))],
            'payments.*.enabled' => 'required|boolean',
            'payments.*.accountTitle' => 'nullable|string|max:120',
            'payments.*.accountNo' => 'nullable|string|max:60',
            'notifs' => 'sometimes|array',
            'notifs.*.key' => ['required', Rule::in(array_keys(self::NOTIFS))],
            'notifs.*.enabled' => 'required|boolean',
        ]);

        $dl = $d['delivery'];
        if ((int) $dl['express'] < (int) $dl['standard']) {
            throw ValidationException::withMessages(['delivery.express' => 'Express charge cannot be lower than the standard charge.']);
        }

        $pay = collect($d['payments'])->keyBy('key');
        if ($pay->count() !== count(self::PAY)) {
            throw ValidationException::withMessages(['payments' => 'Send all four payment methods, each once.']);
        }
        if (! $pay->contains(fn ($p) => (bool) $p['enabled'])) {
            throw ValidationException::withMessages(['payments' => 'Keep at least one payment method turned on.']);
        }
        foreach (self::PAY as $key => [$label, $manual]) {
            $p = $pay[$key];
            if ($manual && $p['enabled'] && trim((string) ($p['accountNo'] ?? '')) === '') {
                throw ValidationException::withMessages(['payments' => "Add the account number for {$label} before turning it on."]);
            }
        }

        $before = $this->shape();

        DB::transaction(function () use ($d, $dl, $pay) {
            $st = $d['store'];
            $this->put('store.name', trim($st['name']), 'string', 'store');
            $this->put('store.phone', trim((string) ($st['phone'] ?? '')), 'string', 'store');
            $this->put('store.email', trim((string) ($st['email'] ?? '')), 'string', 'store');
            $this->put('store.address', trim($st['address']), 'string', 'store');
            foreach (['tagline', 'whatsapp', 'hours'] as $k) {
                if (array_key_exists($k, $st)) $this->put("store.{$k}", trim((string) ($st[$k] ?? '')), 'string', 'store');
            }

            $this->put('delivery.free_above', (string) (int) $dl['freeAbove'], 'int', 'delivery');
            $this->put('delivery.standard_fee', (string) (int) $dl['standard'], 'int', 'delivery');
            $this->put('delivery.express_fee', (string) (int) $dl['express'], 'int', 'delivery');
            $this->put('delivery.free_applies_to_express', $dl['expressFree'] ? '1' : '0', 'bool', 'delivery');
            foreach (['standardDays' => 'standard_days', 'expressDays' => 'express_days'] as $in => $k) {
                if (array_key_exists($in, $dl)) $this->put("delivery.{$k}", trim((string) ($dl[$in] ?? '')), 'string', 'delivery');
            }

            $this->put('stock.low_threshold', (string) (int) $d['lowStockAt'], 'int', 'stock');

            $enabled = array_values(array_filter(array_keys(self::PAY), fn ($k) => (bool) $pay[$k]['enabled']));
            $this->put('payments.enabled', json_encode($enabled), 'json', 'payments');
            foreach (self::PAY as $key => [$label, $manual]) {
                if (! $manual) continue;
                $title = trim((string) ($pay[$key]['accountTitle'] ?? ''));
                $acct = trim((string) ($pay[$key]['accountNo'] ?? ''));
                $this->put("payments.{$key}_title", $title, 'string', 'payments');
                $this->put("payments.{$key}_account", $acct, 'string', 'payments');
                // Public checkout isi purani key se dikhata hai.
                $details = implode("\n", array_filter([$title !== '' ? "Account title: {$title}" : null, $acct !== '' ? "Account no: {$acct}" : null]));
                $this->put("payments.{$key}_details", $details, 'string', 'payments');
            }

            if (isset($d['notifs'])) {
                $rules = $this->rules(DB::table('settings')->pluck('value', 'key')->all());
                foreach ($d['notifs'] as $n) {
                    $rules[$n['key']] = self::NOTIFS[$n['key']][2] ? false : (bool) $n['enabled'];
                }
                // Key mein "private" hai, is liye public settings mein kabhi bahar nahi jati.
                $this->put('notify.private_rules', json_encode($rules), 'json', 'notifications');
            }
        });

        $after = $this->shape();
        $changed = [];
        foreach (['store', 'delivery', 'payments', 'notifs', 'lowStockAt'] as $k) {
            if (json_encode($before[$k]) !== json_encode($after[$k])) $changed[] = $k;
        }
        if ($changed) {
            Audit::log($r->user(), 'settings.update', 'settings', 0, [], ['sections' => $changed]);
        }

        return $after;
    }
}