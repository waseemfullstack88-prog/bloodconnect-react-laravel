<?php

namespace App\Http\Requests\BloodRequest;

use App\Models\BloodRequest;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreBloodRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'patient_name'      => ['required', 'string', 'max:150'],
            'patient_cnic'      => ['required', 'string', 'regex:/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/'],
            'blood_group'       => ['required', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'units'             => ['required', 'integer', 'min:1', 'max:10'],
            'hospital_location' => ['required', 'string', 'max:255'],
            'urgency_level'     => ['required', 'string', 'in:Normal,High,Critical'],
            'description'       => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'patient_cnic.regex' => 'Patient CNIC must follow standard format: 12345-1234567-1.',
            'units.min'          => 'At least 1 unit of blood must be requested.',
            'units.max'          => 'A maximum of 10 units can be requested in a single blood request.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            // Recipients may keep only ONE active request at a time (cancel it to post a new one).
            $user = $this->user();
            if ($user && $user->role === 'recipient') {
                $hasActive = BloodRequest::where('user_id', $user->id)
                    ->whereIn('status', ['Pending', 'Approved'])
                    ->exists();
                if ($hasActive) {
                    $validator->errors()->add(
                        'user',
                        'You already have an active blood request. Cancel it first if you want to post a new one.'
                    );
                }
            }

            $cnic = $this->input('patient_cnic');
            $name = trim($this->input('patient_name'));

            if (!$cnic) {
                return;
            }

            // Anti-Spam Rule 1: Reject second request for the same patient CNIC on the same day
            $hasSubmittedToday = BloodRequest::where('patient_cnic', $cnic)
                ->whereDate('created_at', Carbon::today())
                ->exists();

            if ($hasSubmittedToday) {
                $validator->errors()->add(
                    'patient_cnic',
                    'A blood request for this Patient CNIC has already been submitted today. To prevent request duplication, only one request per patient is allowed per calendar day.'
                );
            }

            // Anti-Spam Rule 2: Keep one patient name associated with each patient CNIC
            $existingNameMismatch = BloodRequest::where('patient_cnic', $cnic)
                ->where('patient_name', '!=', $name)
                ->first();

            if ($existingNameMismatch) {
                $validator->errors()->add(
                    'patient_name',
                    "Patient CNIC {$cnic} is already registered under the patient name '{$existingNameMismatch->patient_name}'. Please ensure consistent patient identification."
                );
            }

            // Anti-Spam Rule 3: Restrict each patient CNIC to at most one active Pending request
            $hasActivePending = BloodRequest::where('patient_cnic', $cnic)
                ->where('status', 'Pending')
                ->exists();

            if ($hasActivePending) {
                $validator->errors()->add(
                    'patient_cnic',
                    'An active Pending request already exists for this Patient CNIC. Additional requests cannot be submitted until the pending request is fulfilled or resolved.'
                );
            }
        });
    }
}
