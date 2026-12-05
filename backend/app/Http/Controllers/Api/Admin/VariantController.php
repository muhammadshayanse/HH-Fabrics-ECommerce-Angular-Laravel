<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminProductResource;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Support\Audit;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class VariantController extends Controller
{
    public const MAX_PHOTOS = 4;

    private function need(Request $r): void
    {
        abort_unless($r->user()->can('products.manage'), 403, 'You do not have permission to manage products.');
    }

    public function store(Request $r, $id)
    {
        $this->need($r);
        $p = Product::findOrFail($id);
        $d = $r->validate([
            'colorId' => ['required', 'integer', 'exists:colors,id', Rule::unique('product_variants', 'color_id')->where('product_id', $p->id)],
            'sku' => 'required|string|max:64|unique:product_variants,sku',
            'price' => 'nullable|integer|min:1|max:10000000',
        ], ['colorId.unique' => 'This product already has that color.']);

        $v = ProductVariant::create([
            'product_id' => $p->id, 'color_id' => $d['colorId'], 'sku' => trim($d['sku']),
            'price' => $d['price'] ?? $p->price_per_suit, 'is_active' => true,
        ]);
        Audit::log($r->user(), 'variant.create', 'variant', $v->id, null, $v->only(['product_id', 'color_id', 'sku', 'price']));
        return response()->json(AdminProductResource::fresh($p->id), 201);
    }

    public function update(Request $r, $id)
    {
        $this->need($r);
        $v = ProductVariant::findOrFail($id);
        $d = $r->validate([
            'sku' => ['sometimes', 'required', 'string', 'max:64', Rule::unique('product_variants', 'sku')->ignore($v->id)],
            'price' => 'sometimes|required|integer|min:1|max:10000000',
            'active' => 'sometimes|boolean',
        ]);
        $old = $v->only(['sku', 'price', 'is_active']);
        if (array_key_exists('sku', $d)) $v->sku = trim($d['sku']);
        if (array_key_exists('price', $d)) $v->price = $d['price'];
        if (array_key_exists('active', $d)) $v->is_active = $d['active'];
        $v->save();
        Audit::log($r->user(), 'variant.update', 'variant', $v->id, $old, $v->only(['sku', 'price', 'is_active']));
        return AdminProductResource::fresh($v->product_id);
    }

    public function destroy(Request $r, $id)
    {
        $this->need($r);
        $v = ProductVariant::findOrFail($id);
        if (DB::table('order_items')->where('variant_id', $v->id)->exists()) {
            abort(422, 'This color has orders. Set it inactive instead of deleting it.');
        }
        $pid = $v->product_id;
        $paths = ProductImage::where('variant_id', $v->id)->pluck('path');
        try {
            $v->forceDelete();
        } catch (QueryException $e) {
            abort(422, 'This color has stock history. Set it inactive instead of deleting it.');
        }
        foreach ($paths as $path) $this->dropFile($path);
        Audit::log($r->user(), 'variant.delete', 'variant', (int) $id, ['sku' => $v->sku], null);
        return AdminProductResource::fresh($pid);
    }

    // ---------- images ----------
    public function upload(Request $r, $id)
    {
        $this->need($r);
        $v = ProductVariant::findOrFail($id);
        $r->validate([
            'images' => 'required|array|min:1|max:' . self::MAX_PHOTOS,
            'images.*' => 'file|image|mimes:jpg,jpeg,png,webp|max:8192',
        ], ['images.*.max' => 'Each photo must be 8 MB or smaller.', 'images.*.mimes' => 'Only JPG, PNG or WebP photos are allowed.', 'images.*.image' => 'Only JPG, PNG or WebP photos are allowed.']);

        $files = $r->file('images');
        $have = ProductImage::where('variant_id', $v->id)->count();
        if ($have + count($files) > self::MAX_PHOTOS) abort(422, 'Maximum ' . self::MAX_PHOTOS . ' photos per color.');

        $next = (int) ProductImage::where('variant_id', $v->id)->max('sort_order') + ($have ? 1 : 0);
        $alt = trim(($v->product?->name ?? '') . ' ' . ($v->color?->name ?? ''));
        foreach ($files as $f) {
            $path = $f->store('products', 'public');
            ProductImage::create(['variant_id' => $v->id, 'path' => $path, 'alt' => $alt ?: null, 'sort_order' => $next++]);
        }
        Audit::log($r->user(), 'image.add', 'variant', $v->id, null, ['count' => count($files)]);
        return response()->json(AdminProductResource::fresh($v->product_id), 201);
    }

    public function destroyImage(Request $r, $id)
    {
        $this->need($r);
        $img = ProductImage::findOrFail($id);
        $v = ProductVariant::withTrashed()->findOrFail($img->variant_id);
        $this->dropFile($img->path);
        $img->delete();
        ProductImage::where('variant_id', $v->id)->orderBy('sort_order')->orderBy('id')->get()
            ->each(fn ($x, $i) => $x->update(['sort_order' => $i]));
        Audit::log($r->user(), 'image.delete', 'variant', $v->id, ['image' => $id], null);
        return AdminProductResource::fresh($v->product_id);
    }

    /** ids ki tarteeb = nayi tarteeb; pehli = main photo. */
    public function reorder(Request $r, $id)
    {
        $this->need($r);
        $v = ProductVariant::findOrFail($id);
        $d = $r->validate(['ids' => 'required|array|min:1', 'ids.*' => 'integer|distinct']);
        $have = ProductImage::where('variant_id', $v->id)->pluck('id')->sort()->values()->all();
        $want = collect($d['ids'])->map(fn ($x) => (int) $x)->sort()->values()->all();
        if ($have !== $want) abort(422, 'The list must contain every photo of this color exactly once.');
        foreach ($d['ids'] as $i => $imgId) ProductImage::where('id', $imgId)->update(['sort_order' => $i]);
        Audit::log($r->user(), 'image.reorder', 'variant', $v->id, null, ['ids' => $d['ids']]);
        return AdminProductResource::fresh($v->product_id);
    }

    private function dropFile(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http')) Storage::disk('public')->delete($path);
    }
}