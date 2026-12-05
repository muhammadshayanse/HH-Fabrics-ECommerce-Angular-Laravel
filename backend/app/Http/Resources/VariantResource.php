<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VariantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'color' => $this->color?->name,
            'hex' => $this->color?->hex,
            'stockSuits' => $this->available(),
            'price' => $this->price,
            'images' => $this->images->map(fn ($i) => $i->url)->values(),
        ];
    }
}