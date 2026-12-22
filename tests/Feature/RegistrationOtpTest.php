<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationOtpTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_registration_generates_6_digit_otp_and_requires_verification(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'role'                  => 'donor',
            'name'                  => 'Muhammad Umar',
            'email'                 => 'umar@example.com',
            'password'              => 'securepass123',
            'password_confirmation' => 'securepass123',
            'blood_group'           => 'O+',
            'phone'                 => '03001234567',
            'cnic'                  => '35202-9876543-1',
            'city'                  => 'Lahore',
            'dob'                   => '2000-01-01',
        ]);

        $response->assertStatus(201);
        $response->assertJson([
            'requires_otp' => true,
            'email'        => 'umar@example.com',
            'role'         => 'donor',
        ]);

        $user = User::where('email', 'umar@example.com')->where('role', 'donor')->first();
        $this->assertNotNull($user);
        $this->assertNull($user->email_verified_at);
        $this->assertNotNull($user->otp_code);
        $this->assertEquals(6, strlen($user->otp_code));

        // Attempting to log in before OTP verification should be forbidden (403)
        $loginRes = $this->postJson('/api/v1/auth/login', [
            'email'    => 'umar@example.com',
            'password' => 'securepass123',
            'role'     => 'donor',
        ]);
        $loginRes->assertStatus(403);

        // Verification with incorrect code must fail with 422
        $wrongOtpRes = $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'umar@example.com',
            'role'  => 'donor',
            'otp'   => '000000',
        ]);
        $wrongOtpRes->assertStatus(422);

        // Verification with valid code activates account
        $validOtpRes = $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'umar@example.com',
            'role'  => 'donor',
            'otp'   => $user->otp_code,
        ]);
        $validOtpRes->assertStatus(200);

        $this->assertNotNull($user->fresh()->email_verified_at);

        // Now login should succeed
        $loginSuccess = $this->postJson('/api/v1/auth/login', [
            'email'    => 'umar@example.com',
            'password' => 'securepass123',
            'role'     => 'donor',
        ]);
        $loginSuccess->assertStatus(200);
    }

    public function test_multi_role_composite_uniqueness_allows_same_email_as_donor_and_recipient(): void
    {
        // 1. Register as Donor
        User::create([
            'name'              => 'Dual Role User',
            'email'             => 'dual@example.com',
            'password'          => 'password123',
            'role'              => 'donor',
            'blood_group'       => 'AB+',
            'phone'             => '03001111111',
            'cnic'              => '35202-0000001-1',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);

        // 2. Register same individual as Recipient - MUST succeed due to composite (email, role) unique index
        $response = $this->postJson('/api/v1/auth/register', [
            'role'                  => 'recipient',
            'name'                  => 'Dual Role User',
            'email'                 => 'dual@example.com',
            'password'              => 'password123',
            'password_confirmation' => 'password123',
            'blood_group'           => 'AB+',
            'phone'                 => '03001111111',
            'cnic'                  => '35202-0000001-1',
            'city'                  => 'Lahore',
            'needs_blood_for'       => 'Family Member',
            'willing_to_donate'     => true,
        ]);

        $response->assertStatus(201);
        $this->assertEquals(2, User::where('email', 'dual@example.com')->count());
    }

    public function test_recipient_registering_for_myself_rejects_mismatched_patient_cnic(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'role'                  => 'recipient',
            'name'                  => 'Test Recipient',
            'email'                 => 'recipient-myself@example.com',
            'password'              => 'password123',
            'password_confirmation' => 'password123',
            'blood_group'           => 'B-',
            'phone'                 => '03245039091',
            'cnic'                  => '12311-2312312-3',
            'city'                  => 'Multan',
            'needs_blood_for'       => 'Myself',
            'patient_cnic'          => '32304-1231231-1', // Different from user's CNIC
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['patient_cnic']);
    }

    public function test_recipient_registering_for_myself_auto_matches_patient_cnic(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'role'                  => 'recipient',
            'name'                  => 'Test Recipient 2',
            'email'                 => 'recipient-myself2@example.com',
            'password'              => 'password123',
            'password_confirmation' => 'password123',
            'blood_group'           => 'B-',
            'phone'                 => '03245039092',
            'cnic'                  => '12311-2312312-4',
            'city'                  => 'Multan',
            'needs_blood_for'       => 'Myself',
            // patient_cnic omitted or identical
        ]);

        $response->assertStatus(201);
        $user = User::where('email', 'recipient-myself2@example.com')->first();
        $this->assertEquals('12311-2312312-4', $user->patient_cnic);
    }
}
