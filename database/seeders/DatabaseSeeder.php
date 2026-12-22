<?php

namespace Database\Seeders;

use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\DonorAlert;
use App\Models\Setting;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Disable foreign key checks for clean truncation
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        Setting::truncate();
        DonorAlert::truncate();
        Donation::truncate();
        BloodRequest::truncate();
        User::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 1. Master Admin
        $admin = User::create([
            'name'              => 'Platform Admin',
            'email'             => 'admin@bloodconnect.example.com',
            'password'          => 'password',
            'role'              => 'admin',
            'blood_group'       => 'O+',
            'city'              => 'Lahore',
            'phone'             => '03000000000',
            'whatsapp_number'   => '03000000000',
            'cnic'              => '35202-0000000-1',
            'is_active'         => true,
            'email_verified_at' => now(),
        ]);

        // 2. Verified Donors
        $donorsData = [
            [
                'name'               => 'Ali Raza',
                'email'              => 'ali@example.com',
                'blood_group'        => 'A+',
                'city'               => 'Lahore',
                'cnic'               => '35202-1111111-1',
                'phone'              => '03011111111',
                'whatsapp_number'    => '03011111111',
                'last_donation_date' => Carbon::now()->subMonths(5), // Eligible
            ],
            [
                'name'               => 'Ayesha Khan',
                'email'              => 'ayesha@example.com',
                'blood_group'        => 'B+',
                'city'               => 'Karachi',
                'cnic'               => '42201-2222222-2',
                'phone'              => '03022222222',
                'whatsapp_number'    => '03022222222',
                'last_donation_date' => Carbon::now()->subMonths(6), // Eligible
            ],
            [
                'name'               => 'Usman Ahmed',
                'email'              => 'usman@example.com',
                'blood_group'        => 'O-',
                'city'               => 'Islamabad',
                'cnic'               => '61101-3333333-3',
                'phone'              => '03033333333',
                'whatsapp_number'    => '03033333333',
                'last_donation_date' => Carbon::now()->subDays(25), // Resting (cooldown)
            ],
            [
                'name'               => 'Zainab Bibi',
                'email'              => 'zainab@example.com',
                'blood_group'        => 'AB+',
                'city'               => 'Lahore',
                'cnic'               => '35202-4444444-4',
                'phone'              => '03044444444',
                'whatsapp_number'    => '03044444444',
                'last_donation_date' => null, // Eligible (never donated)
            ],
            [
                'name'               => 'Bilal Tariq',
                'email'              => 'bilal@example.com',
                'blood_group'        => 'O+',
                'city'               => 'Rawalpindi',
                'cnic'               => '37405-5555555-5',
                'phone'              => '03055555555',
                'whatsapp_number'    => '03055555555',
                'last_donation_date' => Carbon::now()->subDays(45), // Resting
            ],
        ];

        $donorUsers = [];
        foreach ($donorsData as $d) {
            $donorUsers[] = User::create([
                'name'               => $d['name'],
                'email'              => $d['email'],
                'password'           => 'password',
                'role'               => 'donor',
                'blood_group'        => $d['blood_group'],
                'city'               => $d['city'],
                'phone'              => $d['phone'],
                'whatsapp_number'    => $d['whatsapp_number'],
                'cnic'               => $d['cnic'],
                'last_donation_date' => $d['last_donation_date'],
                'is_active'          => true,
                'email_verified_at'  => now(),
            ]);
        }

        // 3. Recipients
        $recipientsData = [
            [
                'name'              => 'Sara Malik',
                'email'             => 'sara@example.com',
                'blood_group'       => 'A+',
                'city'              => 'Lahore',
                'cnic'              => '35202-6666666-6',
                'phone'             => '03066666666',
                'whatsapp_number'   => '03066666666',
                'willing_to_donate' => true, // Dual identity: recipient + willing donor!
                'needs_blood_for'   => 'Family Member',
            ],
            [
                'name'              => 'Kamran Shah',
                'email'             => 'kamran@example.com',
                'blood_group'       => 'B-',
                'city'              => 'Karachi',
                'cnic'              => '42201-7777777-7',
                'phone'             => '03077777777',
                'whatsapp_number'   => '03077777777',
                'willing_to_donate' => false,
                'needs_blood_for'   => 'Myself',
            ],
            [
                'name'              => 'Faisal Qureshi',
                'email'             => 'faisal@example.com',
                'blood_group'       => 'AB-',
                'city'              => 'Multan',
                'cnic'              => '36302-8888888-8',
                'phone'             => '03088888888',
                'whatsapp_number'   => '03088888888',
                'willing_to_donate' => false,
                'needs_blood_for'   => 'Friend',
            ],
        ];

        $recipientUsers = [];
        foreach ($recipientsData as $r) {
            $recipientUsers[] = User::create([
                'name'              => $r['name'],
                'email'             => $r['email'],
                'password'          => 'password',
                'role'              => 'recipient',
                'blood_group'       => $r['blood_group'],
                'city'              => $r['city'],
                'phone'             => $r['phone'],
                'whatsapp_number'   => $r['whatsapp_number'],
                'cnic'              => $r['cnic'],
                'willing_to_donate' => $r['willing_to_donate'],
                'needs_blood_for'   => $r['needs_blood_for'],
                'is_active'         => true,
                'email_verified_at' => now(),
            ]);
        }

        // 4. Blood Requests
        $req1 = BloodRequest::create([
            'user_id'           => $recipientUsers[0]->id, // Sara Malik
            'patient_name'      => 'Tariq Malik',
            'patient_cnic'      => '35202-9999999-1',
            'blood_group'       => 'A+',
            'units'             => 2,
            'hospital_location' => 'Services Hospital, Lahore',
            'urgency_level'     => 'Critical',
            'status'            => 'Pending',
            'description'       => 'Urgent requirement for heart surgery.',
            'created_at'        => Carbon::now()->subHours(4),
        ]);

        $req2 = BloodRequest::create([
            'user_id'           => $recipientUsers[1]->id, // Kamran Shah
            'patient_name'      => 'Fatima Bibi',
            'patient_cnic'      => '42201-9999999-2',
            'blood_group'       => 'B+',
            'units'             => 1,
            'hospital_location' => 'Aga Khan Hospital, Karachi',
            'urgency_level'     => 'High',
            'status'            => 'Pending',
            'description'       => 'Thalassemia blood transfusion required.',
            'created_at'        => Carbon::now()->subDays(1),
        ]);

        $req3 = BloodRequest::create([
            'user_id'           => $recipientUsers[2]->id, // Faisal Qureshi
            'patient_name'      => 'Imran Qureshi',
            'patient_cnic'      => '36302-9999999-3',
            'blood_group'       => 'O+',
            'units'             => 3,
            'hospital_location' => 'Nishtar Hospital, Multan',
            'urgency_level'     => 'Normal',
            'status'            => 'Fulfilled',
            'description'       => 'Orthopedic surgery.',
            'created_at'        => Carbon::now()->subDays(5),
        ]);

        // 5. Donor Alerts
        // Req 1 is A+ in Lahore: should alert Ali Raza ($donorUsers[0]) and Sara Malik herself if willing
        DonorAlert::create([
            'donor_id'           => $donorUsers[0]->id,
            'blood_request_id'   => $req1->id,
            'blood_group'        => 'A+',
            'urgency_level'      => 'Critical',
            'hospital_location'  => 'Services Hospital, Lahore',
            'patient_name'       => 'Tariq Malik',
            'units'              => 2,
            'requester_name'     => $recipientUsers[0]->name,
            'requester_phone'    => $recipientUsers[0]->phone,
            'requester_whatsapp' => $recipientUsers[0]->whatsapp_number,
            'is_read'            => false,
        ]);

        // 6. Completed Donations
        Donation::create([
            'user_id'          => $donorUsers[0]->id,
            'recipient_id'     => $recipientUsers[2]->id,
            'blood_request_id' => $req3->id,
            'blood_group'      => 'A+',
            'units'            => 1,
            'donation_date'    => Carbon::now()->subMonths(5),
            'status'           => 'Completed',
            'notes'            => 'Donated successfully at Nishtar Hospital camp.',
        ]);

        Donation::create([
            'user_id'          => $donorUsers[1]->id,
            'recipient_id'     => $recipientUsers[1]->id,
            'blood_group'      => 'B+',
            'units'            => 1,
            'donation_date'    => Carbon::now()->subMonths(6),
            'status'           => 'Completed',
            'notes'            => 'Direct donation.',
        ]);

        Donation::create([
            'user_id'          => $donorUsers[2]->id, // Usman Ahmed
            'recipient_id'     => null,
            'blood_group'      => 'O-',
            'units'            => 1,
            'donation_date'    => Carbon::now()->subDays(25),
            'status'           => 'Completed',
            'notes'            => 'Emergency drive donation.',
        ]);

        Donation::create([
            'user_id'          => $donorUsers[4]->id, // Bilal Tariq
            'recipient_id'     => null,
            'blood_group'      => 'O+',
            'units'            => 1,
            'donation_date'    => Carbon::now()->subDays(45),
            'status'           => 'Completed',
            'notes'            => 'Voluntary emergency blood donation.',
        ]);

        // 7. System & Contact Settings
        Setting::set('contact_email', 'contact@bloodconnect.example.com', 'contact');
        Setting::set('contact_phone', '+923000000000', 'contact');
        Setting::set('contact_whatsapp', '+923000000000', 'contact');
        Setting::set('contact_address', 'Online Blood Donation System — Pakistan', 'contact');
    }
}
