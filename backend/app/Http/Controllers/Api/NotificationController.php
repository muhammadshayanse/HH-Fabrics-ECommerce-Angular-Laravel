<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;

class NotificationController extends Controller
{
    private function shape(DatabaseNotification $n): array
    {
        $d = (array) $n->data;
        return [
            'id' => $n->id,
            'type' => $d['type'] ?? 'info',
            'title' => $d['title'] ?? '',
            'body' => $d['body'] ?? '',
            'orderNo' => $d['orderNo'] ?? null,
            'readAt' => $n->read_at?->toIso8601String(),
            'createdAt' => $n->created_at?->toIso8601String(),
        ];
    }

    /** Aakhri 30, sirf is user ki. */
    public function index(Request $r)
    {
        return $r->user()->notifications()->latest()->limit(30)->get()->map(fn ($n) => $this->shape($n))->values();
    }

    public function unreadCount(Request $r)
    {
        return ['count' => $r->user()->unreadNotifications()->count()];
    }

    public function read(Request $r, string $id)
    {
        $n = $r->user()->notifications()->where('id', $id)->firstOrFail();
        $n->markAsRead();
        return $this->shape($n->fresh());
    }

    public function readAll(Request $r)
    {
        $r->user()->unreadNotifications()->update(['read_at' => now()]);
        return ['count' => 0];
    }
}