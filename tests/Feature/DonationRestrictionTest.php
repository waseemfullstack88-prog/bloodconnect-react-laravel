<?php

namespace Tests\Feature;

use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\DonorAlert;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DonationRestrictionTest extends TestCase
{
    use RefreshDatabase;

    public function test_donor_who_donated_within_90_days_is_resting_and_cannot_donate(): void
    {
        $donor = User::create([
            'name'               => 'Resting Donor',
            'email'              => 'resting@example.com',
            'password'           => 'password123',
            'role'               => 'donor',
            'blood_group'        => 'A+',
            'phone'              => '03001234567',
            'cnic'               => '35202-1234567-1',
            'city'               => 'Lahore',
            'last_donation_date' => Carbon::now()->subDays(30),
            'email_verified_at'  => now(),
        ]);

        $this->assertFalse($donor->isEligibleToDonate());
        $this->assertEquals(60, $donor->days_until_eligible);

        // Attempting to confirm donation via API must fail with validation error
        $request = BloodRequest::create([
            'user_id'           => $donor->id,
            'patient_name'      => 'Test Patient',
            'patient_cnic'      => '35202-9999999-1',
            'blood_group'       => 'A+',
            'units'             => 1,
            'hospital_location' => 'Lahore General Hospital',
            'urgency_level'     => 'High',
            'status'            => 'Pending',
        ]);

        $response = $this->actingAs($donor)->postJson('/api/v1/donations/confirm', [
            'blood_request_id' => $request->id,
            'units'            => 1,
            'agreed_truthful'  => true,
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['user']);
    }

    public function test_eligible_donor_can_confirm_donation_and_triggers_transaction(): void
    {
        $recipient = User::create([
            'name'              => 'Recipient User',
            'email'             => 'recipient@example.com',
            'password'          => 'password123',
            'role'              => 'recipient',
            'blood_group'       => 'B+',
            'phone'             => '03007654321',
            'cnic'              => '35202-7654321-2',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);

        $donor = User::create([
            'name'               => 'Eligible Donor',
            'email'              => 'eligible@example.com',
            'password'           => 'password123',
            'role'               => 'donor',
            'blood_group'        => 'B+',
            'phone'              => '03001112222',
            'cnic'               => '35202-1112222-3',
            'city'               => 'Lahore',
            'last_donation_date' => Carbon::now()->subDays(95), // Medically eligible
            'email_verified_at'  => now(),
        ]);

        $this->assertTrue($donor->isEligibleToDonate());

        $bloodRequest = BloodRequest::create([
            'user_id'           => $recipient->id,
            'patient_name'      => 'Ahmad Khan',
            'patient_cnic'      => '35202-5555555-5',
            'blood_group'       => 'B+',
            'units'             => 1,
            'hospital_location' => 'Jinnah Hospital',
            'urgency_level'     => 'Critical',
            'status'            => 'Pending',
        ]);

        $alert = DonorAlert::create([
            'donor_id'          => $donor->id,
            'blood_request_id'  => $bloodRequest->id,
            'blood_group'       => 'B+',
            'urgency_level'     => 'Critical',
            'hospital_location' => 'Jinnah Hospital',
            'patient_name'      => 'Ahmad Khan',
            'is_read'           => false,
        ]);

        $response = $this->actingAs($donor)->postJson('/api/v1/donations/confirm', [
            'blood_request_id' => $bloodRequest->id,
            'units'            => 1,
            'notes'            => 'Donated directly to patient attendants.',
            'agreed_truthful'  => true,
        ]);

        $response->assertStatus(200);

        // 1. Blood request must be marked Fulfilled
        $this->assertEquals('Fulfilled', $bloodRequest->fresh()->status);

        // 2. Donation record must exist
        $this->assertDatabaseHas('donations', [
            'user_id'          => $donor->id,
            'recipient_id'     => $recipient->id,
            'blood_request_id' => $bloodRequest->id,
            'status'           => 'Completed',
        ]);

        // 3. Donor cooldown must be reset to today
        $this->assertEquals(now()->toDateString(), $donor->fresh()->last_donation_date->toDateString());
        $this->assertFalse($donor->fresh()->isEligibleToDonate());

        // 4. Alert must be marked as read
        $this->assertTrue((bool) $alert->fresh()->is_read);
    }
}
