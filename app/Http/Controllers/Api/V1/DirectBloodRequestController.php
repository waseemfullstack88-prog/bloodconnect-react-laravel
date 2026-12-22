<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DirectBloodRequest;
use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class DirectBloodRequestController extends Controller
{
    /**
     * Recipient sends a direct blood request to a same-blood-group donor.
     */
    public function store(Request $request): JsonResponse
    {
        $recipient = $request->user();

        if ($recipient->role !== 'recipient' && $recipient->role !== 'admin') {
            return response()->json([
                'message' => 'Only registered recipients can send direct blood requests.',
            ], 403);
        }

        $validated = $request->validate([
            'donor_id'          => ['required', 'exists:users,id'],
            'units'             => ['required', 'integer', 'min:1', 'max:5'],
            'hospital_location' => ['required', 'string', 'max:255'],
            'patient_name'      => ['required', 'string', 'max:150'],
            'contact_phone'     => ['nullable', 'string', 'max:50'],
            'message'           => ['nullable', 'string', 'max:500'],
        ]);

        $donor = User::where('id', $validated['donor_id'])->firstOrFail();

        // 1. Ensure target user is a donor
        if (!$donor->canDonate()) {
            return response()->json([
                'message' => 'The selected user is not an active volunteer blood donor.',
            ], 422);
        }

        // 2. Strict clinical rule: Target donor must have the exact same blood group!
        if ($donor->blood_group !== $recipient->blood_group) {
            return response()->json([
                'message' => "You can only send blood requests to donors with your matching blood group ({$recipient->blood_group}).",
            ], 422);
        }

        // 3. Prevent duplicate active pending direct request to the same donor
        $existing = DirectBloodRequest::where('recipient_id', $recipient->id)
            ->where('donor_id', $donor->id)
            ->where('status', 'Pending')
            ->exists();

        if ($existing) {
            return response()->json([
                'message' => 'You already have an active pending blood request sent to this donor.',
            ], 422);
        }

        $directRequest = DirectBloodRequest::create([
            'recipient_id'      => $recipient->id,
            'donor_id'          => $donor->id,
            'blood_group'       => $recipient->blood_group,
            'units'             => $validated['units'],
            'hospital_location' => $validated['hospital_location'],
            'patient_name'      => $validated['patient_name'],
            'contact_phone'     => $validated['contact_phone'] ?: $recipient->phone,
            'message'           => $validated['message'] ?? null,
            'status'            => 'Pending',
        ]);

        // Dispatch notification email / email log to target donor
        try {
            $subject = "🩸 Direct Blood Request ({$recipient->blood_group}) from {$recipient->name} — BloodConnect";
            $body = "Assalam-o-Alaikum {$donor->name},\n\nRecipient {$recipient->name} has sent you a direct request for {$validated['units']} unit(s) of {$recipient->blood_group} blood for patient {$validated['patient_name']}.\n\nHospital Location: {$validated['hospital_location']}\nContact Phone: " . ($validated['contact_phone'] ?: $recipient->phone) . "\nNotes: " . ($validated['message'] ?? 'None') . "\n\nPlease login to your BloodConnect Donor Dashboard to view and respond to this request.";

            EmailLog::create([
                'to_email' => $donor->email,
                'subject'  => $subject,
                'body'     => nl2br(e($body)),
            ]);

            Mail::raw($body, function ($message) use ($donor, $subject) {
                $message->to($donor->email)->subject($subject);
            });
        } catch (\Throwable $e) {
            Log::warning("Direct blood request email failed for donor #{$donor->id}: " . $e->getMessage());
        }

        return response()->json([
            'message'        => "Your blood request has been sent to {$donor->name} successfully!",
            'direct_request' => $directRequest->load('donor:id,name,phone,whatsapp_number,city,blood_group'),
        ], 201);
    }

    /**
     * List all direct requests sent by current recipient.
     */
    public function recipientIndex(Request $request): JsonResponse
    {
        $requests = DirectBloodRequest::where('recipient_id', $request->user()->id)
            ->with('donor:id,name,phone,whatsapp_number,city,blood_group')
            ->latest()
            ->get();

        return response()->json(['direct_requests' => $requests]);
    }

    /**
     * List all direct requests received by current donor.
     */
    public function donorIndex(Request $request): JsonResponse
    {
        $requests = DirectBloodRequest::where('donor_id', $request->user()->id)
            ->with('recipient:id,name,phone,whatsapp_number,city,blood_group')
            ->latest()
            ->get();

        return response()->json(['direct_requests' => $requests]);
    }

    /**
     * Update direct request status (Cancel by recipient, or Accept / Complete / Decline by donor).
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $directRequest = DirectBloodRequest::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:Pending,Accepted,Completed,Cancelled,Declined'],
        ]);

        $newStatus = $validated['status'];

        // Recipient can only cancel their own pending request
        if ($user->id === $directRequest->recipient_id) {
            if ($newStatus !== 'Cancelled') {
                return response()->json(['message' => 'Recipients can only cancel their request.'], 403);
            }
            if ($directRequest->status !== 'Pending') {
                return response()->json(['message' => 'Only pending requests can be cancelled.'], 422);
            }
            $directRequest->update(['status' => 'Cancelled']);

            return response()->json([
                'message'        => 'Blood request cancelled successfully.',
                'direct_request' => $directRequest,
            ]);
        }

        // Donor can accept, decline, or mark completed
        if ($user->id === $directRequest->donor_id) {
            if (!in_array($newStatus, ['Accepted', 'Declined', 'Completed'])) {
                return response()->json(['message' => 'Invalid status transition for donor.'], 403);
            }

            $directRequest->update(['status' => $newStatus]);

            return response()->json([
                'message'        => "Blood request marked as {$newStatus}.",
                'direct_request' => $directRequest,
            ]);
        }

        // Admin override
        if ($user->role === 'admin') {
            $directRequest->update(['status' => $newStatus]);
            return response()->json([
                'message'        => "Blood request status updated to {$newStatus}.",
                'direct_request' => $directRequest,
            ]);
        }

        return response()->json(['message' => 'Unauthorized action.'], 403);
    }
}
