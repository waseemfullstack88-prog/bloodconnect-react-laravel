<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSettingController extends Controller
{
    /**
     * Retrieve current system settings.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'settings' => Setting::getContactSettings(),
        ]);
    }

    /**
     * Update system contact and helpline settings.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'contact_email'    => ['required', 'email', 'max:255'],
            'contact_phone'    => ['required', 'string', 'max:30'],
            'contact_whatsapp' => ['nullable', 'string', 'max:30'],
            'contact_address'  => ['nullable', 'string', 'max:255'],
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value ?? '', 'contact');
        }

        return response()->json([
            'message'  => 'Platform contact details updated successfully.',
            'settings' => Setting::getContactSettings(),
        ]);
    }
}
