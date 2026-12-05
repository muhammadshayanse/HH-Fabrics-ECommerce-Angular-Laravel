<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminProductResource;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Subcategory;
use App\Support\Audit;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    private function need(Request $r): void
    {
        abort_unless($r->user()->can('products.manage'), 403, 'You do not have permission to manage products.');
    }

    private function rules(?int $ignoreId = null): array
    {
        return [
            'name' => 'required|string|min:2|max:160',
            'slug' => ['nullable', 'string', 'max:180', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('products', 'slug')->ignore($ignoreId)],
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->whereNull('deleted_at')],
            'subcategoryId' => 'nullable|integer|exists:subcategories,id',
            'description' => 'nullable|string|max:5000',
            'composition' => 'nullable|string|max:160',
            'season' => 'nullable|string|max:60',
            'width' => 'nullable|string|max:60',
            'price' => 'required|integer|min:1|max:10000000',
            'status' => 'nullable|in:active,draft',
        ];
    }

    private function fields(array $d): array
    {
        return [
            'category_id' => $d['categoryId'],
            'subcategory_id' => $d['subcategoryId'] ?? null,
            'name' => $d['name'],
            'description' => $d['description'] ?? null,
            'composition' => $d['composition'] ?? 'To be confirmed',
            'season' => $d['season'] ?? 'All season',
            'width' => $d['width'] ?? 'To be confirmed',
            'price_per_suit' => $d['price'],
        ];
    }

    private function checkSub(array $d): void
    {
        if (! empty($d['subcategoryId']) && ! Subcategory::where('id', $d['subcategoryId'])->where('category_id', $d['categoryId'])->exists()) {
            throw ValidationException::withMessages(['subcategoryId' => 'This subcategory does not belong to the chosen category.']);
        }
    }

    public function index(Request $r)
    {
        $this->need($r);
        $q = Product::with(AdminProductResource::relations());

        $s = trim((string) $r->query('search', ''));
        if ($s !== '') {
            $q->where(function ($w) use ($s) {
                $w->where('name', 'like', "%{$s}%")
                  ->orWhereHas('variants', fn ($v) => $v->where('sku', 'like', "%{$s}%"));
            });
        }
        if ($st = $r->query('status')) $q->where('status', $st);
        if ($c = $r->query('categoryId')) $q->where('category_id', (int) $c);

        $page = $q->orderByDesc('id')->paginate(20)->withQueryString();
        return [
            'products' => $page->getCollection()->map(fn ($p) => AdminProductResource::shape($p))->values(),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(), 'total' => $page->total(),
        ];
    }

    public function show(Request $r, $id)
    {
        $this->need($r);
        return AdminProductResource::fresh((int) $id);
    }

    public function store(Request $r)
    {
        $this->need($r);
        $d = $r->validate($this->rules() + [
            'variants' => 'nullable|array|max:30',
            'variants.*.colorId' => 'required|integer|exists:colors,id|distinct',
            'variants.*.sku' => 'required|string|max:64|distinct|unique:product_variants,sku',
            'variants.*.price' => 'nullable|integer|min:1|max:10000000',
        ]);
        $this->checkSub($d);
        $status = $d['status'] ?? 'draft';
        if ($status === 'active' && empty($d['variants'])) {
            throw ValidationException::withMessages(['status' => 'Add at least one color before publishing.']);
        }

        $p = DB::transaction(function () use ($d, $status) {
            $p = Product::create($this->fields($d) + ['slug' => $d['slug'] ?? Slug::unique($d['name'], 'products'), 'status' => $status]);
            foreach ($d['variants'] ?? [] as $v) {
                ProductVariant::create([
                    'product_id' => $p->id, 'color_id' => $v['colorId'], 'sku' => trim($v['sku']),
                    'price' => $v['price'] ?? $d['price'], 'is_active' => true,
                ]);
            }
            return $p;
        });

        Audit::log($r->user(), 'product.create', 'product', $p->id, null, ['name' => $p->name, 'slug' => $p->slug, 'price' => $p->price_per_suit]);
        return response()->json(AdminProductResource::fresh($p->id), 201);
    }

    public function update(Request $r, $id)
    {
        $this->need($r);
        $p = Product::findOrFail($id);
        $d = $r->validate($this->rules($p->id));
        $this->checkSub($d);
        if (($d['status'] ?? null) === 'active') $this->assertPublishable($p);

        $old = $p->only(['name', 'slug', 'category_id', 'price_per_suit', 'status', 'composition']);
        $p->update($this->fields($d) + array_filter(['slug' => $d['slug'] ?? null, 'status' => $d['status'] ?? null]));
        Audit::log($r->user(), 'product.update', 'product', $p->id, $old, $p->only(['name', 'slug', 'category_id', 'price_per_suit', 'status', 'composition']));
        return AdminProductResource::fresh($p->id);
    }

    public function status(Request $r, $id)
    {
        $this->need($r);
        $p = Product::findOrFail($id);
        $d = $r->validate(['status' => 'required|in:active,draft']);
        if ($d['status'] === 'active') $this->assertPublishable($p);

        $old = $p->status;
        $p->update(['status' => $d['status']]);
        Audit::log($r->user(), 'product.status', 'product', $p->id, ['status' => $old], ['status' => $p->status]);
        return AdminProductResource::fresh($p->id);
    }

    public function destroy(Request $r, $id)
    {
        $this->need($r);
        $p = Product::findOrFail($id);
        $variantIds = ProductVariant::withTrashed()->where('product_id', $p->id)->pluck('id');
        if (DB::table('order_items')->whereIn('variant_id', $variantIds)->exists()) {
            abort(422, 'This product has orders. Set it to draft instead of deleting it.');
        }
        Audit::log($r->user(), 'product.delete', 'product', $p->id, ['name' => $p->name, 'slug' => $p->slug], null);
        $p->delete();
        return response()->json(['message' => 'Deleted.']);
    }

    private function assertPublishable(Product $p): void
    {
        if (! ProductVariant::where('product_id', $p->id)->where('is_active', true)->exists()) {
            throw ValidationException::withMessages(['status' => 'Add at least one active color before publishing.']);
        }
    }
}