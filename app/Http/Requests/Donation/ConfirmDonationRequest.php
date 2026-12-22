<?php

namespace App\Http\Requests\Donation;

use App\Models\BloodRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class ConfirmDonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'blood_request_id' => ['required', 'exists:blood_requests,id'],
            'units'            => ['nullable', 'integer', 'min:1', 'max:5'],
            'notes'            => ['nullable', 'string', 'max:500'],
            'agreed_truthful'  => ['required', 'accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'agreed_truthful.accepted' => 'You must check the confirmation box to certify that you have completed this donation.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            $user = $this->user();

            if (!$user->canDonate()) {
                $validator->errors()->add('user', 'Only registered donors or recipients who opted in to donate can record blood donations.');
                return;
            }

            if (!$user->isEligibleToDonate()) {
                $days = $user->days_until_eligible;
                $validator->errors()->add(
                    'user',
                    "Medical restriction: You are currently in the 90-day post-donation recovery window. You will become eligible to donate again in {$days} days."
                );
            }

            $requestId = $this->input('blood_request_id');
            $request = BloodRequest::find($requestId);

            if ($request && $request->status === 'Fulfilled') {
                $validator->errors()->add(
                    'blood_request_id',
                    'This blood request has already been marked as Fulfilled.'
                );
            }
        });
    }
}
