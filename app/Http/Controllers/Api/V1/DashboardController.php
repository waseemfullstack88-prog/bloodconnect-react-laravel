<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use App\Models\DirectBloodRequest;
use App\Models\Donation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Role-specific dashboard payload.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return response()->json([
                'role'     => 'admin',
                'redirect' => '/admin/overview',
            ]);
        }

        if ($user->role === 'donor') {
            return response()->json([
                'role' => 'donor',
                'data' => $this->getDonorDashboardData($user),
            ]);
        }

        // Recipient dashboard
        return response()->json([
            'role' => 'recipient',
            'data' => $this->getRecipientDashboardData($user),
        ]);
    }

    private function getDonorDashboardData(User $donor): array
    {
        $donationsCount = Donation::where('user_id', $donor->id)
            ->where('status', 'Completed')
            ->count();

        // Matching live pending requests matching donor's exact blood group
        $matchingRequests = BloodRequest::where('blood_group', $donor->blood_group)
            ->where('status', 'Pending')
            ->where('user_id', '!=', $donor->id)
            ->with('user:id,name,phone,whatsapp_number,city')
            ->latest()
            ->take(6)
            ->get();

        // Recent alerts
        $alerts = $donor->donorAlerts()
            ->with('bloodRequest')
            ->latest()
            ->take(15)
            ->get();

        $unreadAlertsCount = $donor->donorAlerts()->unread()->count();

        $directRequests = DirectBloodRequest::where('donor_id', $donor->id)
            ->with('recipient:id,name,phone,whatsapp_number,city,blood_group')
            ->latest()
            ->get();

        return [
            'donor' => [
                'id'                  => $donor->id,
                'name'                => $donor->name,
                'email'               => $donor->email,
                'blood_group'         => $donor->blood_group,
                'city'                => $donor->city,
                'phone'               => $donor->phone,
                'whatsapp_number'     => $donor->whatsapp_number ?: $donor->phone,
                'is_eligible'         => $donor->is_eligible,
                'days_until_eligible' => $donor->days_until_eligible,
                'recovery_percentage' => $donor->recovery_percentage,
                'last_donation_date'  => $donor->last_donation_date?->format('M d, Y'),
            ],
            'stats' => [
                'total_donations'       => $donationsCount,
                'lives_impacted'        => $donationsCount * 3,
                'matching_requests_qty' => $matchingRequests->count(),
                'unread_alerts_count'   => $unreadAlertsCount,
                'direct_requests_count' => $directRequests->where('status', 'Pending')->count(),
            ],
            'matching_requests' => $matchingRequests,
            'alerts'            => $alerts,
            'direct_requests'   => $directRequests,
        ];
    }

    private function getRecipientDashboardData(User $recipient): array
    {
        $myRequests = BloodRequest::where('user_id', $recipient->id)
            ->latest()
            ->get();

        $pendingCount = $myRequests->where('status', 'Pending')->count();
        $fulfilledCount = $myRequests->where('status', 'Fulfilled')->count();

        // Matching available donors in the same city or across network
        $bloodGroupNeeded = $recipient->blood_group;
        $matchingDonors = User::donors()
            ->active()
            ->when($bloodGroupNeeded, fn ($q) => $q->where('blood_group', $bloodGroupNeeded))
            ->where('id', '!=', $recipient->id)
            ->orderBy('city', 'asc')
            ->take(6)
            ->get()
            ->map(function ($d) {
                return [
                    'id'                  => $d->id,
                    'name'                => $d->name,
                    'blood_group'         => $d->blood_group,
                    'city'                => $d->city,
                    'phone'               => $d->phone,
                    'whatsapp_number'     => $d->whatsapp_number ?: $d->phone,
                    'is_eligible'         => $d->is_eligible,
                    'days_until_eligible' => $d->days_until_eligible,
                ];
            });

        $donorSection = null;
        // Recipients have no donor section / alerts: they only post requests and contact donors.

        $directRequests = DirectBloodRequest::where('recipient_id', $recipient->id)
            ->with('donor:id,name,phone,whatsapp_number,city,blood_group')
            ->latest()
            ->get();

        return [
            'recipient' => [
                'id'                => $recipient->id,
                'name'              => $recipient->name,
                'email'             => $recipient->email,
                'blood_group'       => $recipient->blood_group,
                'city'              => $recipient->city,
                'phone'             => $recipient->phone,
                'whatsapp_number'   => $recipient->whatsapp_number ?: $recipient->phone,
                'willing_to_donate' => (bool) $recipient->willing_to_donate,
                'needs_blood_for'   => $recipient->needs_blood_for,
            ],
            'stats' => [
                'total_requests'        => $myRequests->count(),
                'pending_requests'      => $pendingCount,
                'fulfilled_requests'    => $fulfilledCount,
                'direct_requests_count' => $directRequests->count(),
                'direct_pending_count'  => $directRequests->where('status', 'Pending')->count(),
            ],
            'my_requests'     => $myRequests,
            'direct_requests' => $directRequests,
            'matching_donors' => $matchingDonors,
            'donor_section'   => $donorSection,
        ];
    }
}
