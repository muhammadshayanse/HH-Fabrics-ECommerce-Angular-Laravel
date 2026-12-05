<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'brand' => $this->brand,
            'categorySlug' => $this->category?->slug,
            'description' => $this->description ?? '',
            'composition' => $this->composition,
            'season' => $this->season,
            'width' => $this->width,
            'pricePerSuit' => $this->price_per_suit,
            'variants' => VariantResource::collection($this->whenLoaded('variants')),
        ];
    }
}