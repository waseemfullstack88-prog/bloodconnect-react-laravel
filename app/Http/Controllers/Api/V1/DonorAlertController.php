<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DonorAlert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DonorAlertController extends Controller
{
    /**
     * Mark single donor alert as read.
     */
    public function markAsRead(Request $request, $id): JsonResponse
    {
        $alert = DonorAlert::where('donor_id', $request->user()->id)->findOrFail($id);
        $alert->markAsRead();

        return response()->json([
            'message'             => 'Alert marked as read.',
            'unread_alerts_count' => $request->user()->donorAlerts()->unread()->count(),
        ]);
    }

    /**
     * Mark all donor alerts as read.
     */
    public function markAllRead(Request $request): JsonResponse
    {
        DonorAlert::where('donor_id', $request->user()->id)->update(['is_read' => true]);

        return response()->json([
            'message'             => 'All alerts marked as read.',
            'unread_alerts_count' => 0,
        ]);
    }
}
