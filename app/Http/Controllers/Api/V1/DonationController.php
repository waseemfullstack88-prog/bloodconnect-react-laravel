<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Donation\ConfirmDonationRequest;
use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\DonorAlert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DonationController extends Controller
{
    /**
     * Confirm completion of blood donation (atomic DB transaction).
     */
    public function confirm(ConfirmDonationRequest $request): JsonResponse
    {
        $donor = $request->user();
        $bloodRequest = BloodRequest::findOrFail($request->blood_request_id);

        $donation = DB::transaction(function () use ($donor, $bloodRequest, $request) {
            // 1. Mark the blood request as Fulfilled
            $bloodRequest->update([
                'status' => 'Fulfilled',
            ]);

            // 2. Create the Donation record
            $donation = Donation::create([
                'user_id'          => $donor->id,
                'recipient_id'     => $bloodRequest->user_id,
                'blood_request_id' => $bloodRequest->id,
                'blood_group'      => $bloodRequest->blood_group,
                'units'            => $request->input('units', 1) ?: 1,
                'donation_date'    => now()->toDateString(),
                'status'           => 'Completed',
                'notes'            => $request->input('notes'),
            ]);

            // 3. Update the donor's last donation date & start 90-day recovery window
            $donor->update([
                'last_donation_date' => now()->toDateString(),
                'recovery_notified'  => false,
            ]);

            // 4. Mark all matching donor alerts for this request as read
            DonorAlert::where('blood_request_id', $bloodRequest->id)->update([
                'is_read' => true,
            ]);

            return $donation;
        });

        return response()->json([
            'message'  => 'Congratulations! Your donation has been recorded and the blood request has been fulfilled.',
            'donation' => $donation,
            'donor'    => [
                'is_eligible'         => $donor->fresh()->is_eligible,
                'days_until_eligible' => $donor->fresh()->days_until_eligible,
                'recovery_percentage' => $donor->fresh()->recovery_percentage,
                'last_donation_date'  => $donor->fresh()->last_donation_date?->format('M d, Y'),
            ],
        ]);
    }

    /**
     * Donor self-reports a donation made outside the system (blood camp, hospital, etc.).
     * Saved as "Pending" until an admin verifies it.
     */
    public function reportExternal(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->canDonate()) {
            return response()->json([
                'message' => 'Only registered donors can report donations.',
                'errors'  => ['user' => ['Only registered donors can report donations.']],
            ], 422);
        }

        $data = $request->validate([
            'donation_date'   => ['required', 'date', 'before_or_equal:today', 'after:' . now()->subYear()->toDateString()],
            'camp_name'       => ['required', 'string', 'max:150'],
            'location'        => ['required', 'string', 'max:200'],
            'blood_group'     => ['nullable', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'units'           => ['nullable', 'integer', 'min:1', 'max:5'],
            'notes'           => ['nullable', 'string', 'max:500'],
            'agreed_truthful' => ['required', 'accepted'],
        ], [
            'agreed_truthful.accepted' => 'You must certify that this donation information is true.',
            'donation_date.before_or_equal' => 'Donation date cannot be in the future.',
        ]);

        $duplicate = Donation::where('user_id', $user->id)
            ->whereDate('donation_date', $data['donation_date'])
            ->where('status', '!=', 'Rejected')
            ->exists();

        if ($duplicate) {
            return response()->json([
                'message' => 'You already have a donation recorded on this date.',
                'errors'  => ['donation_date' => ['You already have a donation recorded on this date.']],
            ], 422);
        }

        $donation = Donation::create([
            'user_id'       => $user->id,
            'blood_group'   => $data['blood_group'] ?? $user->blood_group,
            'units'         => $data['units'] ?? 1,
            'donation_date' => $data['donation_date'],
            'status'        => 'Pending',
            'source'        => 'external',
            'camp_name'     => $data['camp_name'],
            'location'      => $data['location'],
            'notes'         => $data['notes'] ?? null,
        ]);

        return response()->json([
            'message'  => 'Your camp donation was submitted and is awaiting admin verification.',
            'donation' => $donation,
        ], 201);
    }

    /**
     * Donation history for authenticated donor.
     */
    public function history(Request $request): JsonResponse
    {
        $donations = Donation::where('user_id', $request->user()->id)
            ->with(['recipient:id,name,phone,city', 'bloodRequest:id,patient_name,hospital_location'])
            ->orderBy('donation_date', 'desc')
            ->paginate(15);

        return response()->json([
            'donations' => $donations,
        ]);
    }
}
