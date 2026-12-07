<?php

namespace Tests\Feature;

use App\Models\Banner;
use App\Models\ContactMessage;
use App\Models\Page;
use App\Models\SwatchRequest;
use App\Models\User;
use App\Models\WholesaleInquiry;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminContentInboxTest extends DatabaseTestCase
{
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    private array $h = ['Accept' => 'application/json'];

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    private function staff(array $perms, array $abilities = ['admin']): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        $role = Role::firstOrCreate(['name' => 'tester_' . md5(implode(',', $perms)), 'guard_name' => 'web']);
        foreach ($perms as $p) {
            $role->givePermissionTo(Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']));
        }
        $u = User::create([
            'name' => 'Test Staff', 'email' => 'staff' . uniqid() . '@test.test',
            'phone' => '03' . str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT), 'password' => 'secret123',
        ]);
        $u->assignRole($role);
        Sanctum::actingAs($u, $abilities);
        return $u;
    }

    private function png(string $name = 'hero.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::PNG));
    }

    private function data(array $over = []): array
    {
        return array_merge([
            'title' => 'Wash and Wear, everyday ease', 'subtitle' => 'Fabrics that stay sharp.', 'cta' => 'Shop now',
            'link' => '/shop/wash-and-wear', 'slot' => 'hero', 'imageAlt' => 'Black suit fabric',
        ], $over);
    }

    private function mk(string $title, string $placement = 'home_hero', int $order = 0): Banner
    {
        return Banner::create(['title' => $title, 'placement' => $placement, 'sort_order' => $order, 'is_active' => true]);
    }

    // ================= permissions =================
    public function test_content_endpoints_need_the_permission(): void
    {
        $this->getJson('/api/v1/admin/banners')->assertUnauthorized();
        $this->staff(['content.manage'], ['customer']);
        $this->getJson('/api/v1/admin/banners')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/banners')->assertForbidden();
        $this->getJson('/api/v1/admin/pages')->assertForbidden();
        $this->staff(['content.manage']);
        $this->getJson('/api/v1/admin/banners')->assertOk();
        $this->getJson('/api/v1/admin/pages')->assertOk();
    }

    // ================= banners =================
    public function test_create_banner_with_image(): void
    {
        $this->staff(['content.manage']);
        $res = $this->post('/api/v1/admin/banners', $this->data(['image' => $this->png()]), $this->h)
            ->assertCreated()->assertJsonPath('slot', 'hero')->assertJsonPath('active', true)
            ->assertJsonPath('cta', 'Shop now')->assertJsonPath('link', '/shop/wash-and-wear')
            ->assertJsonPath('imageAlt', 'Black suit fabric');

        $this->assertStringContainsString('storage/banners/', $res->json('image'));
        $b = Banner::firstOrFail();
        $this->assertSame('home_hero', $b->placement);
        Storage::disk('public')->assertExists($b->image_path);
        $this->assertDatabaseHas('audit_logs', ['action' => 'banner.create', 'auditable_id' => $b->id]);
    }

    public function test_create_banner_without_image_and_strip_slot(): void
    {
        $this->staff(['content.manage']);
        $this->postJson('/api/v1/admin/banners', ['title' => 'Free delivery above Rs. 6,000', 'slot' => 'strip'])
            ->assertCreated()->assertJsonPath('slot', 'strip')->assertJsonPath('image', null);
        $this->assertSame('home_strip', Banner::firstOrFail()->placement);
    }

    public function test_banner_validation(): void
    {
        $this->staff(['content.manage']);
        $this->postJson('/api/v1/admin/banners', $this->data(['title' => '']))->assertStatus(422)->assertJsonValidationErrors('title');
        $this->postJson('/api/v1/admin/banners', $this->data(['link' => 'javascript:alert(1)']))->assertStatus(422)->assertJsonValidationErrors('link');
        $this->postJson('/api/v1/admin/banners', $this->data(['slot' => 'footer']))->assertStatus(422)->assertJsonValidationErrors('slot');
        $this->post('/api/v1/admin/banners', $this->data(['image' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')]), $this->h)
            ->assertStatus(422)->assertJsonValidationErrors('image');
        $this->assertSame(0, Banner::count());
    }

    public function test_update_banner_replaces_and_removes_image(): void
    {
        $this->staff(['content.manage']);
        $this->post('/api/v1/admin/banners', $this->data(['image' => $this->png('a.png')]), $this->h)->assertCreated();
        $b = Banner::firstOrFail();
        $first = $b->image_path;

        $this->post("/api/v1/admin/banners/{$b->id}", $this->data(['title' => 'New title', 'image' => $this->png('b.png')]), $this->h)
            ->assertOk()->assertJsonPath('title', 'New title');
        $second = $b->fresh()->image_path;
        $this->assertNotSame($first, $second);
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->post("/api/v1/admin/banners/{$b->id}", $this->data(['removeImage' => 1]), $this->h)
            ->assertOk()->assertJsonPath('image', null);
        Storage::disk('public')->assertMissing($second);
        $this->assertNull($b->fresh()->image_path);
    }

    public function test_changing_slot_moves_banner_to_the_end_of_the_other_slot(): void
    {
        $this->staff(['content.manage']);
        $this->mk('S1', 'home_strip', 0);
        $h = $this->mk('H1', 'home_hero', 0);
        $this->postJson("/api/v1/admin/banners/{$h->id}", $this->data(['title' => 'H1', 'slot' => 'strip']))
            ->assertOk()->assertJsonPath('slot', 'strip');
        $this->assertSame('home_strip', $h->fresh()->placement);
        $this->assertSame(1, (int) $h->fresh()->sort_order);
    }

    public function test_activate_and_deactivate(): void
    {
        $this->staff(['content.manage']);
        $b = $this->mk('H1');
        $this->postJson("/api/v1/admin/banners/{$b->id}/active", ['active' => false])->assertOk()->assertJsonPath('active', false);
        $this->assertFalse((bool) $b->fresh()->is_active);
        $this->postJson("/api/v1/admin/banners/{$b->id}/active", ['active' => true])->assertOk()->assertJsonPath('active', true);
        $this->postJson("/api/v1/admin/banners/{$b->id}/active", [])->assertStatus(422);
    }

    public function test_move_banner_swaps_within_its_slot_only(): void
    {
        $this->staff(['content.manage']);
        $a = $this->mk('A', 'home_hero', 0);
        $b = $this->mk('B', 'home_hero', 1);
        $c = $this->mk('C', 'home_hero', 2);
        $this->mk('S', 'home_strip', 0);

        $res = $this->postJson("/api/v1/admin/banners/{$c->id}/move", ['dir' => -1])->assertOk();
        $this->assertSame(['A', 'C', 'B', 'S'], collect($res->json('banners'))->pluck('title')->all());

        $res = $this->postJson("/api/v1/admin/banners/{$a->id}/move", ['dir' => -1])->assertOk();
        $this->assertSame(['A', 'C', 'B', 'S'], collect($res->json('banners'))->pluck('title')->all());

        $res = $this->postJson("/api/v1/admin/banners/{$a->id}/move", ['dir' => 1])->assertOk();
        $this->assertSame(['C', 'A', 'B', 'S'], collect($res->json('banners'))->pluck('title')->all());

        $this->postJson("/api/v1/admin/banners/{$a->id}/move", ['dir' => 5])->assertStatus(422);
    }

    public function test_delete_banner_removes_its_image(): void
    {
        $this->staff(['content.manage']);
        $this->post('/api/v1/admin/banners', $this->data(['image' => $this->png()]), $this->h)->assertCreated();
        $b = Banner::firstOrFail();
        $path = $b->image_path;

        $this->deleteJson("/api/v1/admin/banners/{$b->id}")->assertNoContent();
        $this->assertSame(0, Banner::count());
        Storage::disk('public')->assertMissing($path);
        $this->deleteJson("/api/v1/admin/banners/{$b->id}")->assertNotFound();
    }

    // ================= pages =================
    public function test_pages_list_and_update(): void
    {
        $this->staff(['content.manage']);
        Page::create(['slug' => 'shipping', 'title' => 'Shipping policy', 'body' => 'Old text', 'is_published' => true]);
        Page::create(['slug' => 'privacy', 'title' => 'Privacy policy', 'body' => null, 'is_published' => false]);

        $this->getJson('/api/v1/admin/pages')->assertOk()->assertJsonCount(2, 'pages')
            ->assertJsonPath('pages.0.slug', 'shipping')->assertJsonPath('pages.1.published', false);

        $this->putJson('/api/v1/admin/pages/shipping', ['title' => 'Shipping and delivery', 'body' => "<b>New</b> text\nline two"])
            ->assertOk()->assertJsonPath('title', 'Shipping and delivery')->assertJsonPath('body', "New text\nline two");
        $this->assertDatabaseHas('audit_logs', ['action' => 'page.update']);
    }

    public function test_page_cannot_be_published_without_content(): void
    {
        $this->staff(['content.manage']);
        Page::create(['slug' => 'privacy', 'title' => 'Privacy policy', 'body' => null, 'is_published' => false]);

        $this->putJson('/api/v1/admin/pages/privacy', ['published' => true])->assertStatus(422);
        $this->assertFalse((bool) Page::where('slug', 'privacy')->value('is_published'));

        $this->putJson('/api/v1/admin/pages/privacy', ['body' => 'Final wording.', 'published' => true])
            ->assertOk()->assertJsonPath('published', true);
        $this->putJson('/api/v1/admin/pages/privacy', ['published' => false])->assertOk()->assertJsonPath('published', false);
    }

    public function test_page_validation_and_unknown_slug(): void
    {
        $this->staff(['content.manage']);
        Page::create(['slug' => 'terms', 'title' => 'Terms', 'body' => 'x', 'is_published' => true]);
        $this->putJson('/api/v1/admin/pages/terms', ['title' => ''])->assertStatus(422)->assertJsonValidationErrors('title');
        $this->putJson('/api/v1/admin/pages/nope', ['title' => 'X'])->assertNotFound();
    }

    // ================= inbox permissions =================
    public function test_inbox_needs_the_permission(): void
    {
        $this->getJson('/api/v1/admin/wholesale')->assertUnauthorized();
        $this->staff(['inquiries.view'], ['customer']);
        $this->getJson('/api/v1/admin/wholesale')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/wholesale')->assertForbidden();
        $this->getJson('/api/v1/admin/messages')->assertForbidden();
        $this->staff(['inquiries.view']);
        $this->getJson('/api/v1/admin/wholesale')->assertOk();
        $this->getJson('/api/v1/admin/messages')->assertOk();
    }

    // ================= wholesale =================
    private function lead(string $name = 'Noor Cloth House', string $status = 'new', ?int $qty = 200): WholesaleInquiry
    {
        return WholesaleInquiry::create([
            'business_name' => $name, 'contact_name' => 'Imran Noor', 'phone' => '03005551234', 'city' => 'Hyderabad',
            'expected_monthly_suits' => $qty, 'message' => 'Need rates', 'status' => $status,
        ]);
    }

    public function test_wholesale_list_shape_counts_and_filter(): void
    {
        $this->lead('A', 'new', 200);
        $this->lead('B', 'contacted', null);
        $this->staff(['inquiries.view']);

        $res = $this->getJson('/api/v1/admin/wholesale')->assertOk()->assertJsonCount(2, 'inquiries')
            ->assertJsonPath('counts.new', 1)->assertJsonPath('counts.contacted', 1)->assertJsonPath('counts.won', 0);
        $rows = collect($res->json('inquiries'))->keyBy('business');
        $this->assertSame('200 suits / month', $rows['A']['quantity']);
        $this->assertSame('', $rows['B']['quantity']);
        $this->assertSame('', $rows['A']['note']);

        $this->getJson('/api/v1/admin/wholesale?status=contacted')->assertOk()->assertJsonCount(1, 'inquiries');
    }

    public function test_wholesale_update_status_and_note(): void
    {
        $w = $this->lead();
        $s = $this->staff(['inquiries.view']);

        $this->patchJson("/api/v1/admin/wholesale/{$w->id}", ['status' => 'quoted', 'note' => 'Sent rate list'])
            ->assertOk()->assertJsonPath('status', 'quoted')->assertJsonPath('note', 'Sent rate list');
        $this->assertSame($s->id, (int) $w->fresh()->handled_by);
        $this->assertDatabaseHas('audit_logs', ['action' => 'wholesale.update', 'auditable_id' => $w->id]);

        $this->patchJson("/api/v1/admin/wholesale/{$w->id}", ['note' => 'Called again'])
            ->assertOk()->assertJsonPath('status', 'quoted')->assertJsonPath('note', 'Called again');
    }

    public function test_wholesale_update_validation(): void
    {
        $w = $this->lead();
        $this->staff(['inquiries.view']);
        $this->patchJson("/api/v1/admin/wholesale/{$w->id}", ['status' => 'maybe'])->assertStatus(422)->assertJsonValidationErrors('status');
        $this->patchJson("/api/v1/admin/wholesale/{$w->id}", [])->assertStatus(422);
        $this->patchJson('/api/v1/admin/wholesale/9999', ['status' => 'won'])->assertNotFound();
    }

    // ================= messages =================
    private function seedMessages(): array
    {
        $c1 = ContactMessage::create(['name' => 'Rizwan Ahmed', 'email' => 'r@example.com', 'phone' => '03332220001', 'subject' => 'Order delivery time', 'message' => 'How long to Quetta?']);
        $c2 = ContactMessage::create(['name' => 'Adeel Shah', 'message' => 'Is one suit enough?', 'status' => 'closed']);
        $s1 = SwatchRequest::create(['name' => 'Farhan Siddiqui', 'phone' => '03009990003', 'city' => 'Lahore', 'address_line' => 'House 5, Block B', 'requested_items' => 'Four Season (Navy, Taupe)']);
        return [$c1, $c2, $s1];
    }

    public function test_messages_list_combines_contact_and_swatch(): void
    {
        $this->seedMessages();
        $this->staff(['inquiries.view']);

        $res = $this->getJson('/api/v1/admin/messages')->assertOk()->assertJsonCount(3, 'messages')
            ->assertJsonPath('counts.new', 2)->assertJsonPath('counts.total', 3);
        $rows = collect($res->json('messages'));
        $swatch = $rows->firstWhere('kind', 'swatch');
        $this->assertSame('Swatch request', $swatch['subject']);
        $this->assertSame('House 5, Block B, Lahore', $swatch['address']);
        $this->assertSame('Four Season (Navy, Taupe)', $swatch['fabric']);
        $contact = $rows->firstWhere('name', 'Rizwan Ahmed');
        $this->assertSame('Order delivery time', $contact['subject']);
        $this->assertSame('', $contact['reply']);

        $this->getJson('/api/v1/admin/messages?kind=swatch')->assertOk()->assertJsonCount(1, 'messages');
        $this->getJson('/api/v1/admin/messages?kind=contact')->assertOk()->assertJsonCount(2, 'messages');
        $this->getJson('/api/v1/admin/messages?status=closed')->assertOk()->assertJsonCount(1, 'messages');
    }

    public function test_reply_marks_message_replied_and_keeps_text_when_closed(): void
    {
        [$c1] = $this->seedMessages();
        $s = $this->staff(['inquiries.view']);

        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", ['reply' => 'Delivery takes 3 to 5 working days.'])
            ->assertOk()->assertJsonPath('status', 'replied')->assertJsonPath('reply', 'Delivery takes 3 to 5 working days.');
        $fresh = ContactMessage::find($c1->id);
        $this->assertNotNull($fresh->replied_at);
        $this->assertSame($s->id, (int) $fresh->handled_by);
        $this->assertDatabaseHas('audit_logs', ['action' => 'message.update', 'auditable_id' => $c1->id]);

        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", ['status' => 'closed'])
            ->assertOk()->assertJsonPath('status', 'closed')->assertJsonPath('reply', 'Delivery takes 3 to 5 working days.');
    }

    public function test_swatch_request_can_be_replied_and_closed(): void
    {
        [, , $s1] = $this->seedMessages();
        $this->staff(['inquiries.view']);
        $this->patchJson("/api/v1/admin/messages/swatch/{$s1->id}", ['reply' => 'Swatches sent by TCS.'])
            ->assertOk()->assertJsonPath('kind', 'swatch')->assertJsonPath('status', 'replied');
        $this->patchJson("/api/v1/admin/messages/swatch/{$s1->id}", ['status' => 'closed'])->assertOk()->assertJsonPath('status', 'closed');
    }

    public function test_cannot_mark_replied_without_a_reply_and_bad_input_is_rejected(): void
    {
        [$c1] = $this->seedMessages();
        $this->staff(['inquiries.view']);

        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", ['status' => 'replied'])->assertStatus(422);
        $this->assertSame('new', $c1->fresh()->status);
        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", ['status' => 'closed'])->assertOk();
        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", ['status' => 'done'])->assertStatus(422);
        $this->patchJson("/api/v1/admin/messages/contact/{$c1->id}", [])->assertStatus(422);
        $this->patchJson('/api/v1/admin/messages/other/1', ['status' => 'closed'])->assertNotFound();
        $this->patchJson('/api/v1/admin/messages/contact/9999', ['status' => 'closed'])->assertNotFound();
    }
}