<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WishlistController extends Controller
{
    private function slugs(int $uid): array
    {
        $ids = DB::table('wishlists')->where('user_id', $uid)->pluck('product_id');
        return Product::active()->whereIn('id', $ids)->pluck('slug')->values()->all();
    }

    private function add(int $uid, string $slug): void
    {
        $pid = Product::active()->where('slug', $slug)->value('id');
        if (! $pid) return;
        $has = DB::table('wishlists')->where('user_id', $uid)->where('product_id', $pid)->exists();
        if (! $has) DB::table('wishlists')->insert(['user_id' => $uid, 'product_id' => $pid]);
    }

    public function index(Request $r)
    {
        return $this->slugs($r->user()->id);
    }

    public function store(Request $r, string $slug)
    {
        $this->add($r->user()->id, $slug);
        return $this->slugs($r->user()->id);
    }

    public function destroy(Request $r, string $slug)
    {
        $pid = Product::where('slug', $slug)->value('id');
        if ($pid) DB::table('wishlists')->where('user_id', $r->user()->id)->where('product_id', $pid)->delete();
        return $this->slugs($r->user()->id);
    }

    // Guest ki list login ke baad server list mein mila do
    public function sync(Request $r)
    {
        $d = $r->validate(['slugs' => 'array|max:200', 'slugs.*' => 'string|max:160']);
        foreach ($d['slugs'] ?? [] as $s) $this->add($r->user()->id, $s);
        return $this->slugs($r->user()->id);
    }
}