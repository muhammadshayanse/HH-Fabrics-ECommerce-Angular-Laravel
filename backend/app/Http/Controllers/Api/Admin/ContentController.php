<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Page;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ContentController extends Controller
{
    private const SLOTS = ['hero' => 'home_hero', 'strip' => 'home_strip'];

    private function can(Request $r): void
    {
        abort_unless($r->user()->can('content.manage'), 403, 'You do not have permission to manage site content.');
    }

    // ---------------- banners ----------------
    private function slotOf(?string $placement): string
    {
        $k = array_search($placement, self::SLOTS, true);
        return $k === false ? 'hero' : $k;
    }

    private function shape(Banner $b): array
    {
        return [
            'id' => $b->id, 'title' => $b->title, 'subtitle' => $b->subtitle ?? '', 'cta' => $b->cta ?? '',
            'link' => $b->link_url ?? '', 'slot' => $this->slotOf($b->placement), 'active' => (bool) $b->is_active,
            'image' => $b->image_path ? Storage::disk('public')->url($b->image_path) : null,
            'imageAlt' => $b->image_alt ?? '',
        ];
    }

    private function bannerList(): array
    {
        return ['banners' => Banner::orderBy('placement')->orderBy('sort_order')->orderBy('id')->get()
            ->map(fn ($b) => $this->shape($b))->values()];
    }

    private function rules(): array
    {
        return [
            'title' => 'required|string|max:160',
            'subtitle' => 'nullable|string|max:255',
            'cta' => 'nullable|string|max:60',
            'link' => ['nullable', 'string', 'max:255', 'regex:/^(\/|https?:\/\/)/'],
            'slot' => ['required', Rule::in(array_keys(self::SLOTS))],
            'imageAlt' => 'nullable|string|max:160',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'removeImage' => 'nullable|boolean',
        ];
    }

    private function fields(array $d, string $placement): array
    {
        return [
            'title' => trim($d['title']), 'subtitle' => $d['subtitle'] ?? null, 'cta' => $d['cta'] ?? null,
            'link_url' => $d['link'] ?? null, 'placement' => $placement, 'image_alt' => $d['imageAlt'] ?? null,
        ];
    }

    private function nextOrder(string $placement): int
    {
        return ((int) Banner::where('placement', $placement)->max('sort_order')) + 1;
    }

    private function dropImage(Banner $b): void
    {
        if ($b->image_path) Storage::disk('public')->delete($b->image_path);
    }

    public function banners(Request $r)
    {
        $this->can($r);
        return $this->bannerList();
    }

    public function storeBanner(Request $r)
    {
        $this->can($r);
        $d = $r->validate($this->rules());
        $placement = self::SLOTS[$d['slot']];

        $b = new Banner();
        $b->forceFill($this->fields($d, $placement) + ['is_active' => true, 'sort_order' => $this->nextOrder($placement)]);
        if ($r->hasFile('image')) $b->image_path = $r->file('image')->store('banners', 'public');
        $b->save();

        Audit::log($r->user(), 'banner.create', 'banner', $b->id, [], ['title' => $b->title, 'slot' => $d['slot']]);
        return response()->json($this->shape($b), 201);
    }

    public function updateBanner(Request $r, $id)
    {
        $this->can($r);
        $b = Banner::findOrFail($id);
        $d = $r->validate($this->rules());
        $placement = self::SLOTS[$d['slot']];
        $old = ['title' => $b->title, 'slot' => $this->slotOf($b->placement)];

        $attrs = $this->fields($d, $placement);
        if ($placement !== $b->placement) $attrs['sort_order'] = $this->nextOrder($placement);
        $b->forceFill($attrs);

        if ($r->hasFile('image')) {
            $this->dropImage($b);
            $b->image_path = $r->file('image')->store('banners', 'public');
        }
        if (! $r->hasFile('image') && $r->boolean('removeImage')) {
            $this->dropImage($b);
            $b->image_path = null;
        }
        $b->save();

        Audit::log($r->user(), 'banner.update', 'banner', $b->id, $old, ['title' => $b->title, 'slot' => $d['slot']]);
        return $this->shape($b->fresh());
    }

    public function setBannerActive(Request $r, $id)
    {
        $this->can($r);
        $d = $r->validate(['active' => 'required|boolean']);
        $b = Banner::findOrFail($id);
        $old = ['active' => (bool) $b->is_active];
        $b->forceFill(['is_active' => (bool) $d['active']])->save();
        Audit::log($r->user(), $d['active'] ? 'banner.activate' : 'banner.deactivate', 'banner', $b->id, $old, ['active' => (bool) $d['active']]);
        return $this->shape($b->fresh());
    }

    public function moveBanner(Request $r, $id)
    {
        $this->can($r);
        $d = $r->validate(['dir' => 'required|in:-1,1']);
        $b = Banner::findOrFail($id);

        DB::transaction(function () use ($b, $d) {
            $ids = Banner::where('placement', $b->placement)->orderBy('sort_order')->orderBy('id')->lockForUpdate()->pluck('id')->all();
            $i = array_search($b->id, $ids, true);
            $j = $i + (int) $d['dir'];
            if ($i !== false && $j >= 0 && $j < count($ids)) {
                [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
            }
            foreach ($ids as $pos => $bid) {
                Banner::where('id', $bid)->update(['sort_order' => $pos]);
            }
        });

        return $this->bannerList();
    }

    public function destroyBanner(Request $r, $id)
    {
        $this->can($r);
        $b = Banner::findOrFail($id);
        $this->dropImage($b);
        $title = $b->title;
        $b->delete();
        Audit::log($r->user(), 'banner.delete', 'banner', (int) $id, ['title' => $title], []);
        return response()->noContent();
    }

    // ---------------- pages ----------------
    private function pageShape(Page $p): array
    {
        return [
            'slug' => $p->slug, 'title' => $p->title, 'body' => $p->body ?? '', 'published' => (bool) $p->is_published,
            'metaTitle' => $p->meta_title, 'metaDescription' => $p->meta_description,
            'updatedAt' => $p->updated_at?->toIso8601String(),
        ];
    }

    public function pages(Request $r)
    {
        $this->can($r);
        return ['pages' => Page::orderBy('id')->get()->map(fn ($p) => $this->pageShape($p))->values()];
    }

    public function updatePage(Request $r, $slug)
    {
        $this->can($r);
        $p = Page::where('slug', $slug)->firstOrFail();
        $d = $r->validate([
            'title' => 'sometimes|required|string|max:160',
            'body' => 'sometimes|nullable|string|max:20000',
            'published' => 'sometimes|boolean',
            'metaTitle' => 'sometimes|nullable|string|max:160',
            'metaDescription' => 'sometimes|nullable|string|max:255',
        ]);

        $map = ['title' => 'title', 'body' => 'body', 'published' => 'is_published', 'metaTitle' => 'meta_title', 'metaDescription' => 'meta_description'];
        $new = [];
        foreach ($map as $in => $col) {
            if (! array_key_exists($in, $d)) continue;
            $v = $d[$in];
            if ($in === 'body' && $v !== null) $v = strip_tags($v);
            if ($in === 'published') $v = (bool) $v;
            $new[$col] = $v;
        }

        $willPublish = $new['is_published'] ?? (bool) $p->is_published;
        $body = array_key_exists('body', $new) ? $new['body'] : $p->body;
        if ($willPublish && trim((string) $body) === '') {
            abort(422, 'A page cannot be published without content.');
        }

        $was = (bool) $p->is_published;
        $p->forceFill($new)->save();
        Audit::log($r->user(), 'page.update', 'page', $p->id, ['published' => $was], ['fields' => array_keys($new), 'published' => (bool) $p->is_published]);
        return $this->pageShape($p->fresh());
    }
}