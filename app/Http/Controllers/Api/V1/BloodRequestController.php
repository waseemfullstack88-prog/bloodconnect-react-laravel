<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\BloodRequest\StoreBloodRequestRequest;
use App\Mail\BloodRequestAlertMail;
use App\Models\BloodRequest;
use App\Models\DonorAlert;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class BloodRequestController extends Controller
{
    /**
     * Store a new emergency blood request with strict anti-spam enforcement.
     */
    public function store(StoreBloodRequestRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        // A recipient's request is always for their own blood group.
        if ($user->role === 'recipient' && $user->blood_group) {
            $validated['blood_group'] = $user->blood_group;
        }

        [$bloodRequest, $matchingDonors] = DB::transaction(function () use ($user, $validated) {
            $created = BloodRequest::create([
                'user_id'           => $user->id,
                'patient_name'      => $validated['patient_name'],
                'patient_cnic'      => $validated['patient_cnic'],
                'blood_group'       => $validated['blood_group'],
                'units'             => $validated['units'],
                'hospital_location' => $validated['hospital_location'],
                'urgency_level'     => $validated['urgency_level'],
                'status'            => 'Pending',
                'description'       => $validated['description'] ?? null,
            ]);

            // Notify all eligible donors with exact matching blood group (excluding requester)
            $matchingDonors = User::where('role', 'donor')
                ->active()
                ->where('blood_group', $created->blood_group)
                ->where('id', '!=', $user->id)
                ->get();

            foreach ($matchingDonors as $donor) {
                // Create in-app DonorAlert record
                DonorAlert::create([
                    'donor_id'           => $donor->id,
                    'blood_request_id'   => $created->id,
                    'blood_group'        => $created->blood_group,
                    'urgency_level'      => $created->urgency_level,
                    'hospital_location'  => $created->hospital_location,
                    'patient_name'       => $created->patient_name,
                    'units'              => $created->units,
                    'requester_name'     => $user->name,
                    'requester_phone'    => $user->phone,
                    'requester_whatsapp' => $user->whatsapp_number ?: $user->phone,
                    'is_read'            => false,
                ]);

            }

            return [$created, $matchingDonors];
        });

        // Email every matching-blood-group donor AFTER the request is safely saved,
        // so a mail failure for one donor never blocks the request or other donors.
        foreach ($matchingDonors as $donor) {
            try {
                Mail::to($donor->email)->send(new BloodRequestAlertMail($donor, $bloodRequest));
            } catch (\Throwable $e) {
                Log::warning("Blood request alert email failed for donor #{$donor->id}: " . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'Emergency blood request created and broadcast to eligible donors successfully!',
            'request' => $bloodRequest,
        ], 201);
    }

    /**
     * Retrieve single blood request details.
     */
    public function show($id): JsonResponse
    {
        $request = BloodRequest::with('user:id,name,phone,whatsapp_number,city')->findOrFail($id);

        return response()->json([
            'request' => $request,
        ]);
    }

    /**
     * Cancel own blood request.
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $bloodRequest = BloodRequest::where('user_id', $request->user()->id)->findOrFail($id);

        if ($bloodRequest->status === 'Fulfilled') {
            return response()->json([
                'message' => 'Fulfilled blood requests cannot be cancelled.',
            ], 422);
        }

        $bloodRequest->update(['status' => 'Cancelled']);

        return response()->json([
            'message' => 'Blood request marked as cancelled.',
            'request' => $bloodRequest,
        ]);
    }
}
