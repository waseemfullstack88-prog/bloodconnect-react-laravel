<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_fetch_contact_settings(): void
    {
        Setting::set('contact_email', 'support@bloodconnect.pk');
        Setting::set('contact_phone', '+923001112233');
        Setting::set('contact_whatsapp', '+923001112233');
        Setting::set('contact_address', 'Lahore, Pakistan');

        $response = $this->getJson('/api/v1/public/settings');

        $response->assertStatus(200)
            ->assertJsonPath('settings.contact_email', 'support@bloodconnect.pk')
            ->assertJsonPath('settings.contact_phone', '+923001112233')
            ->assertJsonPath('settings.contact_whatsapp', '+923001112233')
            ->assertJsonPath('settings.contact_address', 'Lahore, Pakistan');
    }

    public function test_non_admin_cannot_update_settings(): void
    {
        $donor = User::factory()->create([
            'role' => 'donor',
            'is_active' => true,
        ]);

        $response = $this->actingAs($donor)
            ->putJson('/api/v1/admin/settings', [
                'contact_email' => 'hacked@example.com',
                'contact_phone' => '1234567890',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_view_settings(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);

        Setting::set('contact_email', 'admin-support@bloodconnect.pk');

        $response = $this->actingAs($admin)->getJson('/api/v1/admin/settings');

        $response->assertStatus(200)
            ->assertJsonPath('settings.contact_email', 'admin-support@bloodconnect.pk');
    }

    public function test_admin_can_update_contact_settings(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);

        $payload = [
            'contact_email'    => 'newhelpline@bloodconnect.pk',
            'contact_phone'    => '+923009988776',
            'contact_whatsapp' => '+923009988776',
            'contact_address'  => 'BloodConnect Central HQ, Islamabad',
        ];

        $response = $this->actingAs($admin)->putJson('/api/v1/admin/settings', $payload);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Platform contact details updated successfully.')
            ->assertJsonPath('settings.contact_email', 'newhelpline@bloodconnect.pk')
            ->assertJsonPath('settings.contact_phone', '+923009988776');

        $this->assertEquals('newhelpline@bloodconnect.pk', Setting::get('contact_email'));
        $this->assertEquals('+923009988776', Setting::get('contact_phone'));
    }

    public function test_admin_cannot_update_with_invalid_email(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->putJson('/api/v1/admin/settings', [
            'contact_email' => 'not-an-email',
            'contact_phone' => '+923009988776',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['contact_email']);
    }
}
