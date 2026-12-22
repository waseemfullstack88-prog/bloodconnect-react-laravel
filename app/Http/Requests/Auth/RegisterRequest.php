<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->input('role') === 'recipient' && $this->input('needs_blood_for') === 'Myself') {
            if (!$this->filled('patient_cnic') && $this->filled('cnic')) {
                $this->merge([
                    'patient_cnic' => $this->input('cnic'),
                ]);
            }
        }
    }

    public function rules(): array
    {
        $role = $this->input('role', 'donor');

        $rules = [
            'role'            => ['required', 'string', 'in:donor,recipient'],
            'name'            => ['required', 'string', 'max:150'],
            'email'           => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->where('role', $role),
            ],
            'password'        => ['required', 'string', 'min:8', 'confirmed'],
            'blood_group'     => ['required', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'phone'           => ['required', 'string', 'regex:/^03[0-9]{9}$/'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^03[0-9]{9}$/'],
            'cnic'            => [
                'required',
                'string',
                'regex:/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/',
                Rule::unique('users', 'cnic')->where('role', $role),
            ],
            'city'            => ['required', 'string', 'max:100'],
        ];

        if ($role === 'donor') {
            $rules['dob']                = ['nullable', 'date', 'before:-18 years'];
            $rules['last_donation_date'] = ['nullable', 'date', 'before_or_equal:today'];
        }

        if ($role === 'recipient') {
            $rules['needs_blood_for']   = ['required', 'string', 'in:Myself,Family Member,Friend,Other'];
            if ($this->input('needs_blood_for') === 'Myself') {
                $rules['patient_cnic']  = ['nullable', 'string', 'same:cnic'];
            } else {
                $rules['patient_cnic']  = ['nullable', 'string', 'regex:/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/'];
            }
            $rules['willing_to_donate'] = ['nullable', 'boolean'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'email.unique'            => 'An account with this email already exists for the selected role.',
            'cnic.unique'             => 'An account with this CNIC already exists for the selected role.',
            'phone.regex'             => 'Phone number must be an 11-digit Pakistani mobile number starting with 03 (e.g. 03001234567).',
            'whatsapp_number.regex'   => 'WhatsApp number must be an 11-digit Pakistani mobile number starting with 03 (e.g. 03001234567).',
            'cnic.regex'              => 'CNIC must follow the standard 13-digit format: 12345-1234567-1.',
            'patient_cnic.regex'      => 'Patient CNIC must follow the standard 13-digit format: 12345-1234567-1.',
            'patient_cnic.same'       => 'When selecting "Myself", the Patient CNIC must match your own CNIC.',
            'dob.before'              => 'Donors must be at least 18 years old to register.',
        ];
    }
}
