<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\Phone;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    private const GUEST = [
        'items' => 'required|array|min:1|max:20',
        'items.*.ref' => 'required|string|max:40',
        'items.*.phone' => 'required|string|max:20',
    ];

    private function shape(object $n): array
    {
        return [
            'id' => (int) $n->id, 'type' => $n->type, 'title' => $n->title, 'body' => $n->body,
            'link' => $n->link, 'ref' => $n->ref,
            'meta' => $n->meta ? json_decode($n->meta, true) : null,
            'read' => $n->read_at !== null,
            'createdAt' => Carbon::parse($n->created_at)->toIso8601String(),
        ];
    }

    private function reply($q): array
    {
        $unread = (clone $q)->whereNull('read_at')->count();
        $rows = $q->orderByDesc('id')->limit(50)->get()->map(fn ($n) => $this->shape($n))->values();
        return ['notifications' => $rows, 'unread' => $unread];
    }

    /** Guest: har (reference, phone) jodi match honi chahiye, warna kuch nahi milta. */
    private function guestQuery(array $items)
    {
        $q = DB::table('customer_notifications');
        $q->where(function ($w) use ($items) {
            foreach ($items as $i) {
                $ref = strtoupper(trim((string) $i['ref']));
                $phone = Phone::normalize((string) $i['phone']);
                $w->orWhere(fn ($x) => $x->where('ref', $ref)->where('phone', $phone));
            }
        });
        return $q;
    }

    // ---- logged-in customer ----
    public function index(Request $r)
    {
        return $this->reply(DB::table('customer_notifications')->where('user_id', $r->user()->id));
    }

    public function read(Request $r)
    {
        $d = $r->validate(['ids' => 'sometimes|array|max:100', 'ids.*' => 'integer']);
        $q = DB::table('customer_notifications')->where('user_id', $r->user()->id)->whereNull('read_at');
        if (! empty($d['ids'])) $q->whereIn('id', $d['ids']);
        $q->update(['read_at' => now()]);
        return ['ok' => true];
    }

    // ---- guest ----
    public function guest(Request $r)
    {
        $d = $r->validate(self::GUEST);
        return $this->reply($this->guestQuery($d['items']));
    }

    public function guestRead(Request $r)
    {
        $d = $r->validate(self::GUEST + ['ids' => 'sometimes|array|max:100', 'ids.*' => 'integer']);
        $q = $this->guestQuery($d['items'])->whereNull('read_at');
        if (! empty($d['ids'])) $q->whereIn('id', $d['ids']);
        $q->update(['read_at' => now()]);
        return ['ok' => true];
    }
}