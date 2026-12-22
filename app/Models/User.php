<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'blood_group',
        'phone',
        'whatsapp_number',
        'cnic',
        'city',
        'father_name',
        'hospital_name',
        'hospital_location',
        'dob',
        'last_donation_date',
        'needs_blood_for',
        'patient_cnic',
        'willing_to_donate',
        'recovery_notified',
        'is_active',
        'otp_code',
        'otp_expires_at',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'otp_code',
    ];

    protected $attributes = [
        'is_active'          => true,
        'willing_to_donate'  => false,
        'recovery_notified'  => true,
    ];

    protected $casts = [
        'email_verified_at'  => 'datetime',
        'dob'                => 'date',
        'last_donation_date' => 'date',
        'willing_to_donate'  => 'boolean',
        'recovery_notified'  => 'boolean',
        'is_active'          => 'boolean',
        'otp_expires_at'     => 'datetime',
        'password'           => 'hashed',
    ];

    protected $appends = [
        'is_eligible',
        'days_until_eligible',
        'recovery_percentage',
    ];

    /**
     * Check if user is an admin.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user can donate blood (role is donor, or recipient opted into donation).
     */
    public function canDonate(): bool
    {
        return $this->role === 'donor' || ($this->role === 'recipient' && (bool) $this->willing_to_donate);
    }

    /**
     * Check if donor is eligible right now based on the 90-day cooldown.
     */
    public function isEligibleToDonate(): bool
    {
        if (!$this->canDonate()) {
            return false;
        }

        if (isset($this->is_active) && !$this->is_active) {
            return false;
        }

        if (is_null($this->last_donation_date)) {
            return true;
        }

        return $this->last_donation_date->lte(now()->subDays(90));
    }

    public function getIsEligibleAttribute(): bool
    {
        return $this->isEligibleToDonate();
    }

    /**
     * Days remaining until eligible (0 if already eligible).
     */
    public function getDaysUntilEligibleAttribute(): int
    {
        if ($this->isEligibleToDonate() || is_null($this->last_donation_date)) {
            return 0;
        }

        $eligibleDate = $this->last_donation_date->copy()->addDays(90);
        return max(0, (int) ceil(now()->floatDiffInDays($eligibleDate, false)));
    }

    /**
     * 0-100% progress of the 90-day recovery cycle.
     */
    public function getRecoveryPercentageAttribute(): int
    {
        if ($this->isEligibleToDonate() || is_null($this->last_donation_date)) {
            return 100;
        }

        $daysPassed = max(0, (int) $this->last_donation_date->diffInDays(now()));
        return min(100, (int) round(($daysPassed / 90) * 100));
    }

    /**
     * Generate a cryptographically secure 6-digit OTP code expiring in 15 minutes.
     */
    public function generateOtp(): string
    {
        $code = (string) random_int(100000, 999999);
        $this->update([
            'otp_code'       => $code,
            'otp_expires_at' => now()->addMinutes(15),
        ]);
        return $code;
    }

    // Relationships
    public function bloodRequests()
    {
        return $this->hasMany(BloodRequest::class);
    }

    public function donations()
    {
        return $this->hasMany(Donation::class, 'user_id');
    }

    public function receivedDonations()
    {
        return $this->hasMany(Donation::class, 'recipient_id');
    }

    public function donorAlerts()
    {
        return $this->hasMany(DonorAlert::class, 'donor_id');
    }

    public function directRequestsSent()
    {
        return $this->hasMany(DirectBloodRequest::class, 'recipient_id');
    }

    public function directRequestsReceived()
    {
        return $this->hasMany(DirectBloodRequest::class, 'donor_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeDonors($query)
    {
        return $query->where(function ($q) {
            $q->where('role', 'donor')
              ->orWhere(function ($r) {
                  $r->where('role', 'recipient')->where('willing_to_donate', true);
              });
        });
    }

    public function scopeEligibleDonors($query, ?string $bloodGroup = null, ?string $city = null, ?string $search = null)
    {
        $cutoffDate = now()->subDays(90)->toDateString();

        $query->where('is_active', true)
              ->where(function ($q) {
                  $q->where('role', 'donor')
                    ->orWhere(function ($r) {
                        $r->where('role', 'recipient')->where('willing_to_donate', true);
                    });
              });

        if ($bloodGroup && $bloodGroup !== 'all') {
            $query->where('blood_group', $bloodGroup);
        }

        if ($city && $city !== 'all') {
            $query->where('city', $city);
        }

        if ($search && trim($search) !== '') {
            $term = '%' . trim($search) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'LIKE', $term)
                  ->orWhere('city', 'LIKE', $term)
                  ->orWhere('blood_group', 'LIKE', $term);
            });
        }

        return $query;
    }
}
