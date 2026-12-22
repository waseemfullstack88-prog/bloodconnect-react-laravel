<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSecurityTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name'              => 'Platform Admin',
            'email'             => 'admin@example.com',
            'password'          => 'adminpass123',
            'role'              => 'admin',
            'blood_group'       => 'O+',
            'phone'             => '03000000000',
            'cnic'              => '35202-0000000-0',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);

        $this->regularUser = User::create([
            'name'              => 'Regular Donor',
            'email'             => 'regular@example.com',
            'password'          => 'pass123456',
            'role'              => 'donor',
            'blood_group'       => 'A+',
            'phone'             => '03001231234',
            'cnic'              => '35202-1231234-5',
            'city'              => 'Lahore',
            'email_verified_at' => now(),
        ]);
    }

    public function test_non_admin_cannot_access_admin_endpoints(): void
    {
        $response = $this->actingAs($this->regularUser)->getJson('/api/v1/admin/overview');
        $response->assertStatus(403);

        $usersRes = $this->actingAs($this->regularUser)->getJson('/api/v1/admin/users');
        $usersRes->assertStatus(403);
    }

    public function test_admin_cannot_delete_their_own_account(): void
    {
        $response = $this->actingAs($this->admin)->deleteJson("/api/v1/admin/users/{$this->admin->id}");

        $response->assertStatus(422);
        $this->assertDatabaseHas('users', ['id' => $this->admin->id]);
    }

    public function test_csv_report_export_escapes_formula_injection_characters(): void
    {
        // Create user with a potentially malicious formula name '=cmd|...'
        User::create([
            'name'              => '=HYPERLINK("http://attacker.com")',
            'email'             => 'inject@example.com',
            'password'          => 'password',
            'role'              => 'donor',
            'blood_group'       => 'B+',
            'phone'             => '03001239999',
            'cnic'              => '35202-9999123-1',
            'city'              => '+LahoreFormula',
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($this->admin)->get('/api/v1/admin/reports/download?type=donors');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

        $content = $response->streamedContent();

        // Must prepend single quote to cell starting with '=' or '+'
        $this->assertStringContainsString("'=HYPERLINK", $content);
        $this->assertStringContainsString("'+LahoreFormula", $content);
    }
}
