<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\ProfileUpdateRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    /**
     * Show personal profile settings.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id'                  => $user->id,
                'name'                => $user->name,
                'email'               => $user->email,
                'role'                => $user->role,
                'blood_group'         => $user->blood_group,
                'phone'               => $user->phone,
                'whatsapp_number'     => $user->whatsapp_number,
                'cnic'                => $user->cnic,
                'city'                => $user->city,
                'willing_to_donate'   => (bool) $user->willing_to_donate,
                'last_donation_date'  => $user->last_donation_date?->format('Y-m-d'),
                'is_eligible'         => $user->is_eligible,
                'days_until_eligible' => $user->days_until_eligible,
            ],
        ]);
    }

    /**
     * Update user profile settings.
     */
    public function update(ProfileUpdateRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        if ($user->role === 'recipient') {
            // Recipients can only change phone (WhatsApp follows it) and password.
            $user->phone = $validated['phone'];
            $user->whatsapp_number = $validated['phone'];
        } else {
            $user->name = $validated['name'];
            $user->phone = $validated['phone'];
            $user->whatsapp_number = $validated['whatsapp_number'] ?: $validated['phone'];
            $user->city = $validated['city'];
            $user->blood_group = $validated['blood_group'];
        }

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully!',
            'user'    => [
                'id'                  => $user->id,
                'name'                => $user->name,
                'email'               => $user->email,
                'role'                => $user->role,
                'blood_group'         => $user->blood_group,
                'phone'               => $user->phone,
                'whatsapp_number'     => $user->whatsapp_number,
                'cnic'                => $user->cnic,
                'city'                => $user->city,
                'willing_to_donate'   => (bool) $user->willing_to_donate,
                'is_eligible'         => $user->is_eligible,
                'days_until_eligible' => $user->days_until_eligible,
            ],
        ]);
    }
}
