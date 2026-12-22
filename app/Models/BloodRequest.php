<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BloodRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'patient_name',
        'patient_cnic',
        'blood_group',
        'units',
        'hospital_location',
        'urgency_level',
        'status',
        'description',
    ];

    protected $casts = [
        'units' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function donations()
    {
        return $this->hasMany(Donation::class);
    }

    public function donorAlerts()
    {
        return $this->hasMany(DonorAlert::class);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'Pending');
    }

    public function scopeFulfilled($query)
    {
        return $query->where('status', 'Fulfilled');
    }

    public function isPending(): bool
    {
        return $this->status === 'Pending';
    }

    public function isFulfilled(): bool
    {
        return $this->status === 'Fulfilled';
    }
}
