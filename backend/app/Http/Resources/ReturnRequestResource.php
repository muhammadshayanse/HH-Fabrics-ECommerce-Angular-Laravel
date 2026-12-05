<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReturnRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'orderNo' => $this->whenLoaded('order', fn () => $this->order?->order_number),
            'type' => $this->type,
            'reason' => $this->reason,
            'note' => $this->details ?? '',
            'status' => $this->status,
            'resolution' => $this->resolution,
            'adminNote' => $this->admin_note,
            'createdAt' => $this->created_at?->toIso8601String(),
            'decidedAt' => $this->decided_at?->toIso8601String(),
        ];
    }

    /** Order ke saath: sab se naya request (ya null). */
    public static function summary($requests): ?array
    {
        $r = $requests->sortByDesc('id')->first();
        return $r ? (new self($r))->resolve() : null;
    }
}