<?php

namespace Tests\Feature;

use App\Models\BloodRequest;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AntiSpamBloodRequestTest extends TestCase
{
    use RefreshDatabase;

    private User $recipient;

    protected function setUp(): void
    {
        parent::setUp();

        $this->recipient = User::create([
            'name'              => 'Requester User',
            'email'             => 'req@example.com',
            'password'          => 'password123',
            'role'              => 'recipient',
            'blood_group'       => 'O-',
            'phone'             => '03009998877',
            'cnic'              => '35202-9998877-1',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);
    }

    public function test_rejects_second_request_for_same_patient_cnic_on_same_day(): void
    {
        // First request created today
        BloodRequest::create([
            'user_id'           => $this->recipient->id,
            'patient_name'      => 'Patient A',
            'patient_cnic'      => '35202-7777777-1',
            'blood_group'       => 'O-',
            'units'             => 2,
            'hospital_location' => 'Services Hospital',
            'urgency_level'     => 'Normal',
            'status'            => 'Approved', // Even if approved, only 1 request per patient per calendar day
        ]);

        $response = $this->actingAs($this->recipient)->postJson('/api/v1/requests', [
            'patient_name'      => 'Patient A',
            'patient_cnic'      => '35202-7777777-1',
            'blood_group'       => 'O-',
            'units'             => 1,
            'hospital_location' => 'Mayo Hospital',
            'urgency_level'     => 'High',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['patient_cnic']);
    }

    public function test_rejects_request_if_patient_cnic_is_submitted_with_a_different_patient_name(): void
    {
        // Request from 10 days ago under name 'Zahid Hussain'
        BloodRequest::create([
            'user_id'           => $this->recipient->id,
            'patient_name'      => 'Zahid Hussain',
            'patient_cnic'      => '35202-8888888-2',
            'blood_group'       => 'O-',
            'units'             => 1,
            'hospital_location' => 'Jinnah Hospital',
            'urgency_level'     => 'Normal',
            'status'            => 'Fulfilled',
            'created_at'        => Carbon::now()->subDays(10),
        ]);

        // Attempting to submit a new request with same CNIC but different name 'Kamran Iqbal'
        $response = $this->actingAs($this->recipient)->postJson('/api/v1/requests', [
            'patient_name'      => 'Kamran Iqbal',
            'patient_cnic'      => '35202-8888888-2',
            'blood_group'       => 'O-',
            'units'             => 1,
            'hospital_location' => 'Jinnah Hospital',
            'urgency_level'     => 'Normal',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['patient_name']);
    }

    public function test_restricts_each_patient_cnic_to_at_most_one_active_pending_request(): void
    {
        // Existing request from 3 days ago is still in 'Pending' status
        BloodRequest::create([
            'user_id'           => $this->recipient->id,
            'patient_name'      => 'Asim Raza',
            'patient_cnic'      => '35202-3333333-3',
            'blood_group'       => 'O-',
            'units'             => 2,
            'hospital_location' => 'Doctor Hospital',
            'urgency_level'     => 'High',
            'status'            => 'Pending',
            'created_at'        => Carbon::now()->subDays(3),
        ]);

        // A new request on a different day must still be rejected while the old one is Pending
        $response = $this->actingAs($this->recipient)->postJson('/api/v1/requests', [
            'patient_name'      => 'Asim Raza',
            'patient_cnic'      => '35202-3333333-3',
            'blood_group'       => 'O-',
            'units'             => 1,
            'hospital_location' => 'Doctor Hospital',
            'urgency_level'     => 'Normal',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['patient_cnic']);
    }
}
