<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DirectBloodRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'recipient_id',
        'donor_id',
        'blood_group',
        'units',
        'hospital_location',
        'patient_name',
        'contact_phone',
        'message',
        'status',
    ];

    protected $casts = [
        'units' => 'integer',
    ];

    public function recipient()
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }

    public function donor()
    {
        return $this->belongsTo(User::class, 'donor_id');
    }
}
