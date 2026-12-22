<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\Setting;
use App\Models\Story;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    /**
     * Public platform metrics for Home page.
     */
    public function stats(): JsonResponse
    {
        $donorCount = User::donors()->active()->count();
        $donationsCount = Donation::where('status', 'Completed')->count();
        $requestsCount = BloodRequest::count();
        $fulfilledCount = BloodRequest::where('status', 'Fulfilled')->count();

        // Blood group breakdown
        $bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        $groupCounts = [];
        foreach ($bloodGroups as $group) {
            $groupCounts[$group] = User::donors()->active()->where('blood_group', $group)->count();
        }

        return response()->json([
            'donor_count'        => $donorCount,
            'hearts_healed'      => $donationsCount,
            'active_network'     => 'All Pakistan',
            'donations_count'    => $donationsCount,
            'requests_count'     => $requestsCount,
            'fulfilled_count'    => $fulfilledCount,
            'blood_group_counts' => $groupCounts,
        ]);
    }

    /**
     * Find Donors directory search.
     */
    public function donors(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $bloodGroup = $request->query('blood_group');
        $city = $request->query('city');

        // Logged-in recipients may only see donors who match their own blood group.
        $viewer = $request->user('sanctum');
        if ($viewer && $viewer->role === 'recipient') {
            $bloodGroup = $viewer->blood_group;
        }

        $query = User::eligibleDonors($bloodGroup, $city, $search)
            ->withCount(['donations' => function ($q) {
                $q->where('status', 'Completed');
            }]);

        $donors = $query->orderBy('name', 'asc')->paginate(12);

        $transformed = $donors->through(function (User $donor) {
            return [
                'id'                  => $donor->id,
                'name'                => $donor->name,
                'blood_group'         => $donor->blood_group,
                'city'                => $donor->city,
                'phone'               => $donor->phone,
                'whatsapp_number'     => $donor->whatsapp_number ?: $donor->phone,
                'donations_count'     => $donor->donations_count,
                'is_eligible'         => $donor->is_eligible,
                'days_until_eligible' => $donor->days_until_eligible,
                'recovery_percentage' => $donor->recovery_percentage,
                'last_donation_date'  => $donor->last_donation_date?->format('M d, Y'),
            ];
        });

        // Unique cities for filter dropdown
        $cities = User::donors()
            ->active()
            ->whereNotNull('city')
            ->distinct()
            ->orderBy('city')
            ->pluck('city');

        return response()->json([
            'donors' => $transformed,
            'cities' => $cities,
        ]);
    }

    /**
     * Public stories showcase (images & video vlogs).
     */
    public function stories(): JsonResponse
    {
        $stories = Story::orderBy('position', 'asc')->get();

        $videos = $stories->filter(fn ($s) => $s->isVideo())->values();
        $images = $stories->filter(fn ($s) => !$s->isVideo())->values();

        return response()->json([
            'videos'  => $videos,
            'images'  => $images,
            'stories' => $stories,
        ]);
    }

    /**
     * Public platform contact & footer settings.
     */
    public function settings(): JsonResponse
    {
        return response()->json([
            'settings' => Setting::getContactSettings(),
        ]);
    }

    /**
     * Local test mail inbox viewer (matching old project /inbox feature).
     */
    public function inbox(): JsonResponse
    {
        $emails = \App\Models\EmailLog::orderBy('created_at', 'desc')->take(50)->get();
        return response()->json([
            'emails' => $emails,
        ]);
    }
}
