<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Color;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Subcategory;
use App\Support\Audit;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CatalogController extends Controller
{
    private function need(Request $r, string ...$perms): void
    {
        abort_unless($r->user()->hasAnyPermission($perms), 403, 'You do not have permission for this action.');
    }

    private function cat(Category $c): array
    {
        return ['id' => $c->id, 'name' => $c->name, 'slug' => $c->slug, 'active' => (bool) $c->is_active, 'products' => (int) ($c->products_count ?? 0)];
    }

    private function sub(Subcategory $s): array
    {
        return ['id' => $s->id, 'categoryId' => $s->category_id, 'name' => $s->name, 'slug' => $s->slug, 'active' => (bool) $s->is_active];
    }

    private function col(Color $c): array
    {
        return ['id' => $c->id, 'name' => $c->name, 'hex' => $c->hex];
    }

    public function meta(Request $r)
    {
        $this->need($r, 'products.manage', 'categories.manage');
        return [
            'categories' => Category::withCount('products')->orderBy('sort_order')->orderBy('id')->get()->map(fn ($c) => $this->cat($c))->values(),
            'subcategories' => Subcategory::orderBy('id')->get()->map(fn ($s) => $this->sub($s))->values(),
            'colors' => Color::orderBy('id')->get()->map(fn ($c) => $this->col($c))->values(),
        ];
    }

    // ---------- categories ----------
    public function storeCategory(Request $r)
    {
        $this->need($r, 'categories.manage');
        $d = $r->validate(['name' => ['required', 'string', 'min:2', 'max:120', Rule::unique('categories', 'name')->whereNull('deleted_at')]]);
        $c = Category::create([
            'name' => $d['name'], 'slug' => Slug::unique($d['name'], 'categories'),
            'is_active' => true, 'sort_order' => (int) Category::withTrashed()->max('sort_order') + 1,
        ]);
        Audit::log($r->user(), 'category.create', 'category', $c->id, null, $c->only(['name', 'slug']));
        return response()->json($this->cat($c), 201);
    }

    public function updateCategory(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $c = Category::findOrFail($id);
        $d = $r->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:120', Rule::unique('categories', 'name')->whereNull('deleted_at')->ignore($c->id)],
            'active' => 'sometimes|boolean',
        ]);
        $old = $c->only(['name', 'is_active']);
        if (array_key_exists('name', $d)) $c->name = $d['name'];
        if (array_key_exists('active', $d)) $c->is_active = $d['active'];
        $c->save();
        Audit::log($r->user(), 'category.update', 'category', $c->id, $old, $c->only(['name', 'is_active']));
        return $this->cat($c->loadCount('products'));
    }

    public function destroyCategory(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $c = Category::findOrFail($id);
        if (Product::withTrashed()->where('category_id', $c->id)->exists()) abort(422, 'This category has products. Hide it instead.');
        if (Subcategory::where('category_id', $c->id)->exists()) abort(422, 'Remove its subcategories first.');
        Audit::log($r->user(), 'category.delete', 'category', $c->id, $c->only(['name', 'slug']), null);
        $c->delete();
        return response()->json(['message' => 'Deleted.']);
    }

    // ---------- subcategories ----------
    public function storeSub(Request $r)
    {
        $this->need($r, 'categories.manage');
        $d = $r->validate([
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->whereNull('deleted_at')],
            'name' => ['required', 'string', 'min:2', 'max:120', Rule::unique('subcategories', 'name')->where('category_id', $r->input('categoryId'))],
        ]);
        $s = Subcategory::create([
            'category_id' => $d['categoryId'], 'name' => $d['name'], 'is_active' => true,
            'slug' => Slug::unique($d['name'], 'subcategories', ['category_id' => $d['categoryId']]),
        ]);
        Audit::log($r->user(), 'subcategory.create', 'subcategory', $s->id, null, $s->only(['name', 'category_id']));
        return response()->json($this->sub($s), 201);
    }

    public function updateSub(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $s = Subcategory::findOrFail($id);
        $d = $r->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:120', Rule::unique('subcategories', 'name')->where('category_id', $s->category_id)->ignore($s->id)],
            'active' => 'sometimes|boolean',
        ]);
        $old = $s->only(['name', 'is_active']);
        if (array_key_exists('name', $d)) $s->name = $d['name'];
        if (array_key_exists('active', $d)) $s->is_active = $d['active'];
        $s->save();
        Audit::log($r->user(), 'subcategory.update', 'subcategory', $s->id, $old, $s->only(['name', 'is_active']));
        return $this->sub($s);
    }

    public function destroySub(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $s = Subcategory::findOrFail($id);
        if (Product::withTrashed()->where('subcategory_id', $s->id)->exists()) abort(422, 'Products use this subcategory. Hide it instead.');
        Audit::log($r->user(), 'subcategory.delete', 'subcategory', $s->id, $s->only(['name', 'category_id']), null);
        $s->delete();
        return response()->json(['message' => 'Deleted.']);
    }

    // ---------- colors ----------
    public function storeColor(Request $r)
    {
        $this->need($r, 'categories.manage');
        $d = $r->validate([
            'name' => 'required|string|min:2|max:60|unique:colors,name',
            'hex' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);
        $c = Color::create(['name' => $d['name'], 'hex' => strtoupper($d['hex'])]);
        Audit::log($r->user(), 'color.create', 'color', $c->id, null, $c->only(['name', 'hex']));
        return response()->json($this->col($c), 201);
    }

    public function updateColor(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $c = Color::findOrFail($id);
        $d = $r->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:60', Rule::unique('colors', 'name')->ignore($c->id)],
            'hex' => ['sometimes', 'required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);
        $old = $c->only(['name', 'hex']);
        if (array_key_exists('name', $d)) $c->name = $d['name'];
        if (array_key_exists('hex', $d)) $c->hex = strtoupper($d['hex']);
        $c->save();
        Audit::log($r->user(), 'color.update', 'color', $c->id, $old, $c->only(['name', 'hex']));
        return $this->col($c);
    }

    public function destroyColor(Request $r, $id)
    {
        $this->need($r, 'categories.manage');
        $c = Color::findOrFail($id);
        if (ProductVariant::withTrashed()->where('color_id', $c->id)->exists()) abort(422, 'This color is used by product variants.');
        Audit::log($r->user(), 'color.delete', 'color', $c->id, $c->only(['name', 'hex']), null);
        $c->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}