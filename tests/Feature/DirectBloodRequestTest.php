<?php

namespace Tests\Feature;

use App\Models\DirectBloodRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DirectBloodRequestTest extends TestCase
{
    use RefreshDatabase;

    private User $recipient;
    private User $matchingDonor;
    private User $otherDonor;

    protected function setUp(): void
    {
        parent::setUp();

        $this->recipient = User::create([
            'name'              => 'Recipient User',
            'email'             => 'recip@example.com',
            'password'          => 'password123',
            'role'              => 'recipient',
            'blood_group'       => 'A+',
            'phone'             => '03001112233',
            'cnic'              => '35202-1112233-1',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);

        $this->matchingDonor = User::create([
            'name'              => 'Matching Donor',
            'email'             => 'matching@example.com',
            'password'          => 'password123',
            'role'              => 'donor',
            'blood_group'       => 'A+',
            'phone'             => '03004445566',
            'cnic'              => '35202-4445566-1',
            'city'              => 'Lahore',
            'is_active'         => true,
            'is_eligible'       => true,
            'email_verified_at' => now(),
        ]);

        $this->otherDonor = User::create([
            'name'              => 'Other Donor',
            'email'             => 'other@example.com',
            'password'          => 'password123',
            'role'              => 'donor',
            'blood_group'       => 'O-',
            'phone'             => '03007778899',
            'cnic'              => '35202-7778899-1',
            'city'              => 'Lahore',
            'is_active'         => true,
            'is_eligible'       => true,
            'email_verified_at' => now(),
        ]);
    }

    public function test_recipient_can_send_direct_blood_request_to_same_blood_group_donor(): void
    {
        $response = $this->actingAs($this->recipient)->postJson('/api/v1/direct-requests', [
            'donor_id'          => $this->matchingDonor->id,
            'units'             => 2,
            'hospital_location' => 'Services Hospital, Lahore',
            'patient_name'      => 'Ahmad Ali',
            'contact_phone'     => '03001112233',
            'message'           => 'Urgent surgery scheduled.',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('direct_blood_requests', [
            'recipient_id'      => $this->recipient->id,
            'donor_id'          => $this->matchingDonor->id,
            'blood_group'       => 'A+',
            'units'             => 2,
            'status'            => 'Pending',
        ]);
    }

    public function test_rejects_direct_request_to_different_blood_group_donor(): void
    {
        $response = $this->actingAs($this->recipient)->postJson('/api/v1/direct-requests', [
            'donor_id'          => $this->otherDonor->id, // O- vs recipient's A+
            'units'             => 1,
            'hospital_location' => 'Mayo Hospital, Lahore',
            'patient_name'      => 'Ahmad Ali',
        ]);

        $response->assertStatus(422);
        $response->assertJsonFragment([
            'message' => 'You can only send blood requests to donors with your matching blood group (A+).',
        ]);
    }

    public function test_rejects_duplicate_active_pending_request_to_same_donor(): void
    {
        DirectBloodRequest::create([
            'recipient_id'      => $this->recipient->id,
            'donor_id'          => $this->matchingDonor->id,
            'blood_group'       => 'A+',
            'units'             => 1,
            'hospital_location' => 'Services Hospital',
            'patient_name'      => 'Ahmad Ali',
            'contact_phone'     => '03001112233',
            'status'            => 'Pending',
        ]);

        $response = $this->actingAs($this->recipient)->postJson('/api/v1/direct-requests', [
            'donor_id'          => $this->matchingDonor->id,
            'units'             => 1,
            'hospital_location' => 'Services Hospital',
            'patient_name'      => 'Ahmad Ali',
        ]);

        $response->assertStatus(422);
        $response->assertJsonFragment([
            'message' => 'You already have an active pending blood request sent to this donor.',
        ]);
    }

    public function test_donor_can_accept_and_complete_direct_blood_request(): void
    {
        $directRequest = DirectBloodRequest::create([
            'recipient_id'      => $this->recipient->id,
            'donor_id'          => $this->matchingDonor->id,
            'blood_group'       => 'A+',
            'units'             => 1,
            'hospital_location' => 'Services Hospital',
            'patient_name'      => 'Ahmad Ali',
            'contact_phone'     => '03001112233',
            'status'            => 'Pending',
        ]);

        // Donor accepts
        $resAccept = $this->actingAs($this->matchingDonor)->patchJson("/api/v1/direct-requests/{$directRequest->id}/status", [
            'status' => 'Accepted',
        ]);
        $resAccept->assertStatus(200);
        $this->assertEquals('Accepted', $directRequest->fresh()->status);

        // Donor marks complete
        $resComplete = $this->actingAs($this->matchingDonor)->patchJson("/api/v1/direct-requests/{$directRequest->id}/status", [
            'status' => 'Completed',
        ]);
        $resComplete->assertStatus(200);
        $this->assertEquals('Completed', $directRequest->fresh()->status);
    }

    public function test_recipient_can_cancel_their_own_pending_request(): void
    {
        $directRequest = DirectBloodRequest::create([
            'recipient_id'      => $this->recipient->id,
            'donor_id'          => $this->matchingDonor->id,
            'blood_group'       => 'A+',
            'units'             => 1,
            'hospital_location' => 'Services Hospital',
            'patient_name'      => 'Ahmad Ali',
            'contact_phone'     => '03001112233',
            'status'            => 'Pending',
        ]);

        $response = $this->actingAs($this->recipient)->patchJson("/api/v1/direct-requests/{$directRequest->id}/status", [
            'status' => 'Cancelled',
        ]);

        $response->assertStatus(200);
        $this->assertEquals('Cancelled', $directRequest->fresh()->status);
    }
}
