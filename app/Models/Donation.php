<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Donation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'recipient_id',
        'blood_request_id',
        'hospital_id',
        'blood_group',
        'units',
        'donation_date',
        'status',
        'notes',
        'source',
        'camp_name',
        'location',
    ];

    protected $casts = [
        'units'         => 'integer',
        'donation_date' => 'date',
    ];

    public function donor()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function recipient()
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }

    public function bloodRequest()
    {
        return $this->belongsTo(BloodRequest::class);
    }
}
