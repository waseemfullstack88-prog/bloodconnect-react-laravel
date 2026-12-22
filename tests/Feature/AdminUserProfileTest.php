<?php

namespace Tests\Feature;

use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $donor;
    private User $recipient;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name'              => 'Platform Admin',
            'email'             => 'admin@bloodconnect.example.com',
            'password'          => 'password',
            'role'              => 'admin',
            'blood_group'       => 'O+',
            'phone'             => '03001234567',
            'cnic'              => '35202-1234567-1',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);

        $this->donor = User::create([
            'name'               => 'Bilal Tariq',
            'email'              => 'bilal@example.com',
            'password'           => 'password',
            'role'               => 'donor',
            'blood_group'        => 'O+',
            'phone'              => '03007654321',
            'whatsapp_number'    => '03007654321',
            'cnic'               => '35202-7654321-2',
            'city'               => 'Lahore',
            'last_donation_date' => now()->subDays(45)->toDateString(),
            'email_verified_at'  => now(),
        ]);

        $this->recipient = User::create([
            'name'              => 'Kamran Shah',
            'email'             => 'kamran@example.com',
            'password'          => 'password',
            'role'              => 'recipient',
            'blood_group'       => 'B+',
            'phone'             => '03219876543',
            'cnic'              => '35202-9876543-3',
            'city'              => 'Karachi',
            'hospital_name'     => 'Aga Khan University Hospital',
            'hospital_location' => 'Stadium Road, Karachi',
            'needs_blood_for'   => 'Cardiac Surgery',
            'willing_to_donate' => true,
            'email_verified_at' => now(),
        ]);

        // Add a donation for donor
        Donation::create([
            'user_id'       => $this->donor->id,
            'recipient_id'  => $this->recipient->id,
            'blood_group'   => 'O+',
            'units'         => 1,
            'donation_date' => now()->subDays(45)->toDateString(),
            'status'        => 'Completed',
        ]);

        // Add a blood request for recipient
        BloodRequest::create([
            'user_id'           => $this->recipient->id,
            'patient_name'      => 'Kamran Shah',
            'patient_cnic'      => '35202-9876543-3',
            'blood_group'       => 'B+',
            'units'             => 2,
            'hospital_location' => 'Stadium Road, Karachi',
            'urgency_level'     => 'Critical',
            'status'            => 'Pending',
        ]);
    }

    public function test_admin_can_view_donor_profile_with_donations_and_eligibility(): void
    {
        $response = $this->actingAs($this->admin)->getJson("/api/v1/admin/users/{$this->donor->id}");

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'user' => [
                'id',
                'name',
                'email',
                'role',
                'blood_group',
                'is_eligible',
                'days_until_eligible',
                'recovery_percentage',
                'donations_count',
                'total_units_donated',
                'donations',
            ],
        ]);

        $userData = $response->json('user');
        $this->assertEquals('Bilal Tariq', $userData['name']);
        $this->assertEquals(1, $userData['donations_count']);
        $this->assertEquals(1, $userData['total_units_donated']);
        $this->assertFalse($userData['is_eligible']);
        $this->assertGreaterThan(0, $userData['days_until_eligible']);
        $this->assertNotEmpty($userData['donations']);
    }

    public function test_admin_can_view_recipient_profile_with_requests_and_hospital_info(): void
    {
        $response = $this->actingAs($this->admin)->getJson("/api/v1/admin/users/{$this->recipient->id}");

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'user' => [
                'id',
                'name',
                'email',
                'role',
                'blood_group',
                'hospital_name',
                'hospital_location',
                'needs_blood_for',
                'willing_to_donate',
                'blood_requests_count',
                'received_donations_count',
                'blood_requests',
            ],
        ]);

        $userData = $response->json('user');
        $this->assertEquals('Kamran Shah', $userData['name']);
        $this->assertEquals('Aga Khan University Hospital', $userData['hospital_name']);
        $this->assertEquals(1, $userData['blood_requests_count']);
        $this->assertEquals(1, $userData['received_donations_count']);
        $this->assertTrue($userData['willing_to_donate']);
        $this->assertNotEmpty($userData['blood_requests']);
    }

    public function test_non_admin_cannot_access_user_profile_endpoint(): void
    {
        $response = $this->actingAs($this->donor)->getJson("/api/v1/admin/users/{$this->recipient->id}");
        $response->assertStatus(403);
    }
}
