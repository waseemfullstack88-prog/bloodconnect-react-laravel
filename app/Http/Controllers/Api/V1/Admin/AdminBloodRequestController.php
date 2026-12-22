<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBloodRequestController extends Controller
{
    /**
     * List all blood requests for admin moderation.
     */
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $bloodGroup = $request->query('blood_group');
        $urgency = $request->query('urgency');

        $query = BloodRequest::with('user:id,name,email,phone,city');

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($bloodGroup && $bloodGroup !== 'all') {
            $query->where('blood_group', $bloodGroup);
        }

        if ($urgency && $urgency !== 'all') {
            $query->where('urgency_level', $urgency);
        }

        $requests = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'requests' => $requests,
        ]);
    }

    /**
     * Update blood request status.
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:Pending,Approved,Fulfilled,Cancelled,Rejected'],
        ]);

        $bloodRequest = BloodRequest::findOrFail($id);
        $bloodRequest->update(['status' => $validated['status']]);

        return response()->json([
            'message' => "Blood request status updated to {$validated['status']}.",
            'request' => $bloodRequest,
        ]);
    }
}
