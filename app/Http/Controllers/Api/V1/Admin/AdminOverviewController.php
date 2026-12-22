<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class AdminOverviewController extends Controller
{
    /**
     * Admin Dashboard metrics & Chart.js series data.
     */
    public function index(): JsonResponse
    {
        $totalDonors = User::where('role', 'donor')->count();
        $totalRecipients = User::where('role', 'recipient')->count();
        $pendingRequests = BloodRequest::where('status', 'Pending')->count();
        $fulfilledRequests = BloodRequest::where('status', 'Fulfilled')->count();
        $totalDonations = Donation::where('status', 'Completed')->count();

        // Blood Group Distribution for Bar Chart
        $bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        $bloodGroupCounts = [];
        foreach ($bloodGroups as $group) {
            $bloodGroupCounts[$group] = User::where('blood_group', $group)
                ->where(function ($q) {
                    $q->where('role', 'donor')
                      ->orWhere(function ($r) {
                          $r->where('role', 'recipient')->where('willing_to_donate', true);
                      });
                })->count();
        }

        // 12-Month Trends for Line Chart
        $months = [];
        $requestsTrend = [];
        $donationsTrend = [];

        for ($i = 11; $i >= 0; $i--) {
            $monthStart = Carbon::now()->subMonths($i)->startOfMonth();
            $monthEnd = Carbon::now()->subMonths($i)->endOfMonth();
            $label = $monthStart->format('M Y');

            $months[] = $label;
            $requestsTrend[] = BloodRequest::whereBetween('created_at', [$monthStart, $monthEnd])->count();
            $donationsTrend[] = Donation::whereBetween('created_at', [$monthStart, $monthEnd])->count();
        }

        // Recent activity tables
        $recentRequests = BloodRequest::with('user:id,name,phone')
            ->latest()
            ->take(5)
            ->get();

        $recentDonations = Donation::with(['donor:id,name,blood_group', 'recipient:id,name'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'kpis' => [
                'total_donors'       => $totalDonors,
                'total_recipients'   => $totalRecipients,
                'pending_requests'   => $pendingRequests,
                'fulfilled_requests' => $fulfilledRequests,
                'total_donations'    => $totalDonations,
            ],
            'charts' => [
                'blood_groups' => [
                    'labels' => $bloodGroups,
                    'data'   => array_values($bloodGroupCounts),
                ],
                'monthly_trends' => [
                    'labels'    => $months,
                    'requests'  => $requestsTrend,
                    'donations' => $donationsTrend,
                ],
            ],
            'recent_requests'  => $recentRequests,
            'recent_donations' => $recentDonations,
        ]);
    }
}
