<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'group',
    ];

    /**
     * Retrieve setting value by key with optional fallback.
     */
    public static function get(string $key, ?string $default = null): ?string
    {
        $record = static::where('key', $key)->first();
        return $record ? $record->value : $default;
    }

    /**
     * Upsert a setting key-value pair.
     */
    public static function set(string $key, ?string $value, string $group = 'contact'): self
    {
        return static::updateOrCreate(
            ['key' => $key],
            ['value' => $value, 'group' => $group]
        );
    }

    /**
     * Retrieve all contact settings in structured array.
     */
    public static function getContactSettings(): array
    {
        return [
            'contact_email'    => static::get('contact_email', 'contact@bloodconnect.example.com'),
            'contact_phone'    => static::get('contact_phone', '+923000000000'),
            'contact_whatsapp' => static::get('contact_whatsapp', '+923000000000'),
            'contact_address'  => static::get('contact_address', 'Online Blood Donation System — Pakistan'),
        ];
    }
}
