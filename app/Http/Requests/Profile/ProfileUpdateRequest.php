<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;

class ProfileUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        // Recipients may only change their phone number and password.
        if ($this->user()->role === 'recipient') {
            return [
                'phone'            => ['required', 'string', 'regex:/^03[0-9]{9}$/'],
                'current_password' => ['nullable', 'required_with:password', 'current_password'],
                'password'         => ['nullable', 'string', 'min:8', 'confirmed'],
            ];
        }

        return [
            'name'              => ['required', 'string', 'max:150'],
            'phone'             => ['required', 'string', 'regex:/^03[0-9]{9}$/'],
            'whatsapp_number'   => ['nullable', 'string', 'regex:/^03[0-9]{9}$/'],
            'city'              => ['required', 'string', 'max:100'],
            'blood_group'       => ['required', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'willing_to_donate' => ['nullable', 'boolean'],
            'current_password'  => ['nullable', 'required_with:password', 'current_password'],
            'password'          => ['nullable', 'string', 'min:8', 'confirmed'],
        ];
    }
}
