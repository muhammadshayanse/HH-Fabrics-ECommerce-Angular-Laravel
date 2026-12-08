<?php

namespace Tests\Feature;

use App\Mail\HhMail;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\GuestOrderClaim;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class EmailVerificationTest extends DatabaseTestCase
{
    private const SUBJECT = 'Verify your email address';
    private const VERIFY = '/api/v1/email/verify';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(CatalogSeeder::class);
        Mail::fake();
    }

    private function register(string $email = 'new@example.com', string $phone = '03001112223')
    {
        return $this->postJson('/api/v1/register', ['name' => 'New Buyer', 'email' => $email, 'phone' => $phone, 'password' => 'secret123']);
    }

    private function mails(string $email)
    {
        return Mail::queued(HhMail::class, fn (HhMail $m) => $m->hasTo($email) && $m->subjectLine === self::SUBJECT);
    }

    /** Aakhri verification email ke link ke parameters. */
    private function link(string $email): array
    {
        $m = $this->mails($email)->last();
        $this->assertNotNull($m, 'verification email nahi mili');
        parse_str((string) parse_url($m->ctaUrl, PHP_URL_QUERY), $q);
        return $q;
    }

    private function verified(string $email, string $phone): User
    {
        $this->register($email, $phone)->assertCreated();
        $this->postJson(self::VERIFY, $this->link($email))->assertOk();
        return User::where('email', $email)->firstOrFail();
    }

    private function placeGuest(string $email): Order
    {
        $v = ProductVariant::with('product')->get()->first(fn ($x) => $x->is_active && $x->product && $x->product->status === 'active');
        $this->postJson('/api/v1/orders', [
            'fullName' => 'Test Buyer', 'phone' => '03001234567', 'email' => $email, 'city' => 'Karachi',
            'address' => 'House 1, Block 2, Test Area', 'payment' => 'cod', 'delivery' => 'standard',
            'lines' => [['variantId' => $v->id, 'length' => 'suit', 'qty' => 1]],
        ])->assertCreated();
        return Order::latest('id')->firstOrFail();
    }

    public function test_register_queues_one_verification_email_and_starts_unverified(): void
    {
        $this->register()->assertCreated()->assertJsonPath('user.emailVerified', false);

        $this->assertCount(1, $this->mails('new@example.com'));
        $this->assertEqualsCanonicalizing(['id', 'hash', 'expires', 'signature'], array_keys($this->link('new@example.com')));
        $this->assertNull(User::where('email', 'new@example.com')->first()->email_verified_at);
    }

    public function test_the_link_verifies_the_email(): void
    {
        $this->register()->assertCreated();

        $this->postJson(self::VERIFY, $this->link('new@example.com'))
            ->assertOk()->assertJsonPath('status', 'verified')->assertJsonPath('emailVerified', true);

        $u = User::where('email', 'new@example.com')->firstOrFail();
        $this->assertNotNull($u->email_verified_at);

        Sanctum::actingAs($u, ['customer']);
        $this->getJson('/api/v1/me')->assertOk()->assertJsonPath('emailVerified', true);
    }

    public function test_using_the_link_again_is_harmless(): void
    {
        $this->register()->assertCreated();
        $q = $this->link('new@example.com');

        $this->postJson(self::VERIFY, $q)->assertOk()->assertJsonPath('status', 'verified');
        $this->postJson(self::VERIFY, $q)->assertOk()->assertJsonPath('status', 'already_verified');
    }

    public function test_tampered_links_are_refused(): void
    {
        $this->register()->assertCreated();
        $q = $this->link('new@example.com');

        $this->postJson(self::VERIFY, array_merge($q, ['signature' => str_repeat('a', 64)]))->assertStatus(422);
        $this->postJson(self::VERIFY, array_merge($q, ['hash' => sha1('other@example.com')]))->assertStatus(422);
        $this->postJson(self::VERIFY, array_merge($q, ['expires' => (int) $q['expires'] + 100000]))->assertStatus(422);
        $this->postJson(self::VERIFY, array_merge($q, ['id' => (int) $q['id'] + 1]))->assertStatus(422);

        $this->assertNull(User::where('email', 'new@example.com')->first()->email_verified_at);
    }

    public function test_an_expired_link_is_refused(): void
    {
        $this->register()->assertCreated();
        $q = $this->link('new@example.com');

        $this->travel(2)->days();
        $res = $this->postJson(self::VERIFY, $q)->assertStatus(422);
        $this->assertStringContainsString('expired', (string) $res->json('message'));
        $this->travelBack();

        $this->assertNull(User::where('email', 'new@example.com')->first()->email_verified_at);
    }

    public function test_verifying_claims_the_guest_orders_of_that_email(): void
    {
        $o = $this->placeGuest('new@example.com');
        $this->register()->assertCreated();
        $this->assertNull($o->fresh()->user_id);

        $this->postJson(self::VERIFY, $this->link('new@example.com'))->assertOk();

        $u = User::where('email', 'new@example.com')->firstOrFail();
        $this->assertSame($u->id, $o->fresh()->user_id);
    }

    public function test_resend_needs_a_login_and_sends_a_fresh_link(): void
    {
        $this->postJson('/api/v1/email/resend')->assertStatus(401);

        $this->register()->assertCreated();
        Sanctum::actingAs(User::where('email', 'new@example.com')->firstOrFail(), ['customer']);

        $this->postJson('/api/v1/email/resend')->assertOk()->assertJsonPath('status', 'sent');
        $this->assertCount(2, $this->mails('new@example.com'));
    }

    public function test_resend_for_a_verified_user_sends_nothing(): void
    {
        $u = $this->verified('new@example.com', '03001112223');
        Sanctum::actingAs($u, ['customer']);

        $this->postJson('/api/v1/email/resend')->assertOk()->assertJsonPath('status', 'already_verified');
        $this->assertCount(1, $this->mails('new@example.com'));
    }

    public function test_resend_is_rate_limited(): void
    {
        $this->register()->assertCreated();
        Sanctum::actingAs(User::where('email', 'new@example.com')->firstOrFail(), ['customer']);

        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/v1/email/resend')->assertOk();
        }
        $this->postJson('/api/v1/email/resend')->assertStatus(429);
    }

    public function test_changing_the_email_drops_the_verification(): void
    {
        $u = $this->verified('old@example.com', '03001112223');
        $old = $this->link('old@example.com');
        Sanctum::actingAs($u, ['customer']);

        $this->putJson('/api/v1/profile', ['name' => 'New Buyer', 'email' => 'fresh@example.com', 'phone' => '03001112223'])
            ->assertOk()->assertJsonPath('emailVerified', false);

        $this->assertNull($u->fresh()->email_verified_at);
        $this->assertCount(1, $this->mails('fresh@example.com'));

        $this->postJson(self::VERIFY, $old)->assertStatus(422);   // purane email ki link bekaar
        $this->assertNull($u->fresh()->email_verified_at);

        $this->postJson(self::VERIFY, $this->link('fresh@example.com'))->assertOk();
        $this->assertNotNull($u->fresh()->email_verified_at);
    }

    public function test_a_verified_user_cannot_claim_someone_elses_orders_by_changing_email(): void
    {
        $victimOrder = $this->placeGuest('victim@example.com');
        $u = $this->verified('attacker@example.com', '03001112223');
        Sanctum::actingAs($u, ['customer']);

        $this->putJson('/api/v1/profile', ['name' => 'Attacker', 'email' => 'victim@example.com', 'phone' => '03001112223'])
            ->assertOk()->assertJsonPath('emailVerified', false);

        $this->assertSame(0, GuestOrderClaim::forUser($u->fresh()));
        $this->assertNull($victimOrder->fresh()->user_id);
    }
}