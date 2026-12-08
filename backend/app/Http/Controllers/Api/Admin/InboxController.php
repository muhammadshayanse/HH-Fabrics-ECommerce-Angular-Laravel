<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\SwatchRequest;
use App\Models\WholesaleInquiry;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class InboxController extends Controller
{
    private const LEAD = ['new', 'contacted', 'quoted', 'won', 'lost'];
    private const MSG = ['new', 'replied', 'closed'];

    private function can(Request $r): void
    {
        abort_unless($r->user()->can('inquiries.view'), 403, 'You do not have permission to view inquiries.');
    }

    private function iso($v): ?string
    {
        return $v ? Carbon::parse($v)->toIso8601String() : null;
    }

    // ---------------- wholesale ----------------
    private function lead(WholesaleInquiry $w): array
    {
        return [
            'id' => $w->id, 'business' => $w->business_name, 'contact' => $w->contact_name, 'phone' => $w->phone,
            'email' => $w->email ?? '', 'city' => $w->city,
            'quantity' => $w->expected_monthly_suits ? $w->expected_monthly_suits . ' suits / month' : '',
            'message' => $w->message ?? '', 'createdAt' => $this->iso($w->created_at),
            'status' => $w->status, 'note' => $w->note ?? '',
        ];
    }

    public function wholesale(Request $r)
    {
        $this->can($r);
        $q = WholesaleInquiry::query()->latest('id');
        $st = $r->query('status');
        if (in_array($st, self::LEAD, true)) $q->where('status', $st);

        $counts = array_merge(
            array_fill_keys(self::LEAD, 0),
            WholesaleInquiry::selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status')->map(fn ($c) => (int) $c)->all()
        );

        return ['inquiries' => $q->get()->map(fn ($w) => $this->lead($w))->values(), 'counts' => $counts];
    }

    public function updateWholesale(Request $r, $id)
    {
        $this->can($r);
        $d = $r->validate([
            'status' => ['sometimes', 'required', 'in:' . implode(',', self::LEAD)],
            'note' => 'sometimes|nullable|string|max:1000',
        ]);
        if ($d === []) abort(422, 'Nothing to update.');

        $w = WholesaleInquiry::findOrFail($id);
        $old = ['status' => $w->status];
        $w->forceFill($d + ['handled_by' => $r->user()->id])->save();
        Audit::log($r->user(), 'wholesale.update', 'wholesale_inquiry', $w->id, $old, ['status' => $w->status]);
        return $this->lead($w->fresh());
    }

    // ---------------- messages (contact + swatch) ----------------
    private function msgShape(string $kind, $m): array
    {
        $base = [
            'id' => $m->id, 'kind' => $kind, 'name' => $m->name, 'phone' => $m->phone ?? '',
            'createdAt' => $this->iso($m->created_at), 'status' => $m->status,
            'reply' => $m->reply ?? '', 'repliedAt' => $this->iso($m->replied_at),
        ];
        if ($kind === 'swatch') {
            return $base + [
                'email' => '', 'subject' => 'Swatch request', 'message' => 'Swatch request',
                'address' => trim($m->address_line . ', ' . $m->city, ', '), 'fabric' => $m->requested_items ?? '',
            ];
        }
        return $base + ['email' => $m->email ?? '', 'subject' => $m->subject ?? '', 'message' => $m->message];
    }

    public function messages(Request $r)
    {
        $this->can($r);
        $kind = $r->query('kind');
        $st = $r->query('status');

        $rows = collect();
        if ($kind !== 'swatch') {
            $q = ContactMessage::query();
            if (in_array($st, self::MSG, true)) $q->where('status', $st);
            $rows = $rows->concat($q->get()->map(fn ($m) => $this->msgShape('contact', $m)));
        }
        if ($kind !== 'contact') {
            $q = SwatchRequest::query();
            if (in_array($st, self::MSG, true)) $q->where('status', $st);
            $rows = $rows->concat($q->get()->map(fn ($m) => $this->msgShape('swatch', $m)));
        }

        return [
            'messages' => $rows->sortByDesc(fn ($m) => $m['createdAt'])->values(),
            'counts' => [
                'new' => ContactMessage::where('status', 'new')->count() + SwatchRequest::where('status', 'new')->count(),
                'total' => ContactMessage::count() + SwatchRequest::count(),
            ],
        ];
    }

    public function updateMessage(Request $r, $kind, $id)
    {
        $this->can($r);
        $model = match ($kind) {
            'contact' => ContactMessage::class,
            'swatch' => SwatchRequest::class,
            default => abort(404),
        };
        $d = $r->validate([
            'status' => ['sometimes', 'required', 'in:' . implode(',', self::MSG)],
            'reply' => 'sometimes|nullable|string|max:2000',
        ]);
        if ($d === []) abort(422, 'Nothing to update.');

        $m = $model::findOrFail($id);
        $oldStatus = $m->status;
        $hasReply = array_key_exists('reply', $d);
        $reply = $hasReply ? trim((string) ($d['reply'] ?? '')) : (string) ($m->reply ?? '');

        $status = $d['status'] ?? $m->status;
        if ($hasReply && $reply !== '' && ! isset($d['status']) && $m->status === 'new') $status = 'replied';
        if ($status === 'replied' && $reply === '') abort(422, 'Write a reply before marking this as replied.');

        $attrs = ['status' => $status, 'handled_by' => $r->user()->id];
        if ($hasReply) {
            $attrs['reply'] = $reply === '' ? null : $reply;
            if ($reply !== '' && $reply !== (string) ($m->reply ?? '')) $attrs['replied_at'] = now();
        }
        $m->forceFill($attrs)->save();
        if ($kind === 'contact' && isset($attrs['replied_at'])) \App\Services\Notifier::contactReplied($m);

        Audit::log($r->user(), 'message.update', $kind . '_message', $m->id, ['status' => $oldStatus], ['status' => $status, 'replied' => $reply !== '']);
        return $this->msgShape($kind, $m->fresh());
    }
}