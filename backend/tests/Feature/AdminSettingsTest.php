<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use App\Support\Shop;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\DatabaseTestCase;

class AdminSettingsTest extends DatabaseTestCase
{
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

    private function valid(array $over = []): array
    {
        return array_replace_recursive([
            'store' => ['name' => 'HH Fabrics', 'phone' => '+92 307 2920092', 'email' => 'care@hhfabrics.pk', 'address' => 'Ghousia Market, Kharadar, Karachi'],
            'delivery' => ['freeAbove' => 7000, 'standard' => 250, 'express' => 450, 'expressFree' => true],
            'lowStockAt' => 12,
            'payments' => [
                ['key' => 'cod', 'enabled' => true, 'accountTitle' => '', 'accountNo' => ''],
                ['key' => 'ibft', 'enabled' => true, 'accountTitle' => 'HH Fabrics', 'accountNo' => 'PK36SCBL0000001123456702'],
                ['key' => 'easypaisa', 'enabled' => false, 'accountTitle' => '', 'accountNo' => ''],
                ['key' => 'jazzcash', 'enabled' => false, 'accountTitle' => '', 'accountNo' => ''],
            ],
            'notifs' => [['key' => 'newOrder', 'enabled' => false], ['key' => 'whatsapp', 'enabled' => true]],
        ], $over);
    }

    public function test_settings_need_the_permission(): void
    {
        $this->getJson('/api/v1/admin/settings')->assertUnauthorized();
        $this->staff(['settings.manage'], ['customer']);
        $this->getJson('/api/v1/admin/settings')->assertForbidden();
        $this->staff(['orders.view']);
        $this->getJson('/api/v1/admin/settings')->assertForbidden();
        $this->putJson('/api/v1/admin/settings', $this->valid())->assertForbidden();
        $this->staff(['settings.manage']);
        $this->getJson('/api/v1/admin/settings')->assertOk();
    }

    public function test_defaults_when_nothing_is_saved_yet(): void
    {
        $this->staff(['settings.manage']);
        $res = $this->getJson('/api/v1/admin/settings')->assertOk()
            ->assertJsonPath('store.name', 'HH Fabrics')
            ->assertJsonPath('delivery.freeAbove', (int) config('shop.free_delivery_above'))
            ->assertJsonPath('delivery.standard', (int) config('shop.fees.standard'))
            ->assertJsonPath('delivery.express', (int) config('shop.fees.express'))
            ->assertJsonPath('delivery.expressFree', false)
            ->assertJsonPath('lowStockAt', 5)
            ->assertJsonCount(4, 'payments')->assertJsonCount(6, 'notifs');

        $this->assertTrue(collect($res->json('payments'))->every(fn ($p) => $p['enabled'] === true));
        $n = collect($res->json('notifs'))->keyBy('key');
        $this->assertTrue($n['newOrder']['enabled']);
        $this->assertFalse($n['whatsapp']['enabled']);
        $this->assertTrue($n['whatsapp']['locked']);
    }

    public function test_update_saves_reads_back_and_is_audited_once(): void
    {
        $this->staff(['settings.manage']);
        $res = $this->putJson('/api/v1/admin/settings', $this->valid())->assertOk()
            ->assertJsonPath('delivery.freeAbove', 7000)->assertJsonPath('delivery.expressFree', true)
            ->assertJsonPath('lowStockAt', 12)->assertJsonPath('payments.1.accountNo', 'PK36SCBL0000001123456702')
            ->assertJsonPath('payments.2.enabled', false);

        $n = collect($res->json('notifs'))->keyBy('key');
        $this->assertFalse($n['newOrder']['enabled']);
        $this->assertTrue($n['proof']['enabled']);

        $this->assertDatabaseHas('settings', ['key' => 'delivery.free_above', 'value' => '7000']);
        $this->assertDatabaseHas('settings', ['key' => 'delivery.free_applies_to_express', 'value' => '1']);
        $this->assertDatabaseHas('settings', ['key' => 'stock.low_threshold', 'value' => '12']);
        $this->assertDatabaseHas('settings', ['key' => 'payments.enabled', 'value' => '["cod","ibft"]']);
        $details = (string) Setting::where('key', 'payments.ibft_details')->value('value');
        $this->assertStringContainsString('Account no: PK36SCBL0000001123456702', $details);
        $this->assertDatabaseHas('audit_logs', ['action' => 'settings.update']);

        $this->getJson('/api/v1/admin/settings')->assertOk()->assertJsonPath('delivery.freeAbove', 7000);

        $this->putJson('/api/v1/admin/settings', $this->valid())->assertOk();
        $this->assertSame(1, \DB::table('audit_logs')->where('action', 'settings.update')->count());
    }

    public function test_whatsapp_notification_cannot_be_turned_on(): void
    {
        $this->staff(['settings.manage']);
        $res = $this->putJson('/api/v1/admin/settings', $this->valid())->assertOk();
        $w = collect($res->json('notifs'))->firstWhere('key', 'whatsapp');
        $this->assertFalse($w['enabled']);
        $this->assertTrue($w['locked']);
    }

    public function test_delivery_and_store_validation(): void
    {
        $this->staff(['settings.manage']);
        $this->putJson('/api/v1/admin/settings', $this->valid(['delivery' => ['express' => 200]]))
            ->assertStatus(422)->assertJsonValidationErrors('delivery.express');
        $this->putJson('/api/v1/admin/settings', $this->valid(['delivery' => ['freeAbove' => 0]]))
            ->assertStatus(422)->assertJsonValidationErrors('delivery.freeAbove');
        $this->putJson('/api/v1/admin/settings', $this->valid(['delivery' => ['standard' => -5]]))
            ->assertStatus(422)->assertJsonValidationErrors('delivery.standard');
        $this->putJson('/api/v1/admin/settings', $this->valid(['store' => ['phone' => 'abc']]))
            ->assertStatus(422)->assertJsonValidationErrors('store.phone');
        $this->putJson('/api/v1/admin/settings', $this->valid(['store' => ['email' => 'not-an-email']]))
            ->assertStatus(422)->assertJsonValidationErrors('store.email');
        $this->putJson('/api/v1/admin/settings', $this->valid(['store' => ['address' => '']]))
            ->assertStatus(422)->assertJsonValidationErrors('store.address');
        $this->putJson('/api/v1/admin/settings', $this->valid(['lowStockAt' => -1]))
            ->assertStatus(422)->assertJsonValidationErrors('lowStockAt');
        $this->assertSame(0, Setting::count());
    }

    public function test_payment_validation(): void
    {
        $this->staff(['settings.manage']);
        $this->putJson('/api/v1/admin/settings', $this->valid(['payments' => [0 => ['enabled' => false], 1 => ['enabled' => false]]]))
            ->assertStatus(422)->assertJsonValidationErrors('payments');
        $this->putJson('/api/v1/admin/settings', $this->valid(['payments' => [1 => ['accountNo' => '']]]))
            ->assertStatus(422)->assertJsonValidationErrors('payments');
        $this->putJson('/api/v1/admin/settings', $this->valid(['payments' => [3 => ['key' => 'cod']]]))
            ->assertStatus(422)->assertJsonValidationErrors('payments');
        $this->putJson('/api/v1/admin/settings', $this->valid(['payments' => [3 => ['key' => 'paypal']]]))
            ->assertStatus(422);
        $this->putJson('/api/v1/admin/settings', $this->valid(['notifs' => [0 => ['key' => 'sms']]]))
            ->assertStatus(422);
        $this->assertSame(0, Setting::count());
    }

    // ================= Shop helper (checkout ke qaide) =================
    private function set(string $key, string $value, string $type = 'int', string $group = 'delivery'): void
    {
        Setting::updateOrCreate(['key' => $key], ['value' => $value, 'type' => $type, 'group' => $group]);
    }

    public function test_shop_falls_back_to_config_when_nothing_is_saved(): void
    {
        $free = (int) config('shop.free_delivery_above');
        $this->assertSame($free, Shop::freeAbove());
        $this->assertSame((int) config('shop.fees.standard'), Shop::standardFee($free - 1));
        $this->assertSame(0, Shop::standardFee($free));
        $this->assertSame((int) config('shop.fees.express'), Shop::expressFee($free));
        $this->assertSame((int) config('shop.return_window_days', 7), Shop::returnWindow());
    }

    public function test_shop_uses_saved_settings(): void
    {
        $this->set('delivery.free_above', '8000');
        $this->set('delivery.standard_fee', '300');
        $this->set('delivery.express_fee', '500');
        $this->set('delivery.free_applies_to_express', '0', 'bool');
        $this->set('returns.window_days', '10', 'int', 'returns');

        $this->assertSame(300, Shop::standardFee(7999));
        $this->assertSame(0, Shop::standardFee(8000));
        $this->assertSame(500, Shop::expressFee(7999));
        $this->assertSame(500, Shop::expressFee(8000));
        $this->assertSame(10, Shop::returnWindow());

        $this->set('delivery.free_applies_to_express', '1', 'bool');
        $this->assertSame(500, Shop::expressFee(7999));
        $this->assertSame(0, Shop::expressFee(8000));
    }

    public function test_saving_settings_changes_the_shop_rules(): void
    {
        $this->staff(['settings.manage']);
        $this->putJson('/api/v1/admin/settings', $this->valid(['delivery' => ['freeAbove' => 9000, 'standard' => 350, 'express' => 600, 'expressFree' => false]]))->assertOk();
        $this->assertSame(350, Shop::standardFee(8999));
        $this->assertSame(0, Shop::standardFee(9000));
        $this->assertSame(600, Shop::expressFee(9500));
    }
}