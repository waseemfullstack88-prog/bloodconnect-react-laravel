<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDonationController extends Controller
{
    /**
     * List all donations ledger with search and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $bloodGroup = $request->query('blood_group');
        $status = $request->query('status');

        $query = Donation::with([
            'donor:id,name,email,phone,city,blood_group',
            'recipient:id,name,phone,city',
            'bloodRequest:id,patient_name,hospital_location',
        ]);

        if ($bloodGroup && $bloodGroup !== 'all') {
            $query->where('blood_group', $bloodGroup);
        }

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        $donations = $query->orderBy('donation_date', 'desc')->paginate(15);

        return response()->json([
            'donations' => $donations,
        ]);
    }

    /**
     * Verify or reject a donor-reported (external/camp) donation.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:Completed,Rejected'],
        ]);

        $donation = Donation::with('donor')->findOrFail($id);

        if ($donation->status !== 'Pending') {
            return response()->json(['message' => 'Only pending donations can be reviewed.'], 422);
        }

        $donation->update(['status' => $data['status']]);

        if ($data['status'] === 'Completed' && $donation->donor) {
            $donor = $donation->donor;
            $date = $donation->donation_date;
            if (!$donor->last_donation_date || $date->gt($donor->last_donation_date)) {
                $donor->update([
                    'last_donation_date' => $date->toDateString(),
                    'recovery_notified'  => false,
                ]);
            }
        }

        return response()->json([
            'message'  => "Donation marked as {$data['status']}.",
            'donation' => $donation->fresh(),
        ]);
    }
}
