<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\DonorAlert;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    /**
     * User management directory with filters.
     */
    public function index(Request $request): JsonResponse
    {
        $role = $request->query('role');
        $bloodGroup = $request->query('blood_group');
        $city = $request->query('city');
        $search = $request->query('search');

        $query = User::query();

        if ($role && $role !== 'all') {
            $query->where('role', $role);
        }

        if ($bloodGroup && $bloodGroup !== 'all') {
            $query->where('blood_group', $bloodGroup);
        }

        if ($city && trim($city) !== '' && $city !== 'all') {
            $query->where('city', 'LIKE', '%' . trim($city) . '%');
        }

        if ($search && trim($search) !== '') {
            $term = '%' . trim($search) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'LIKE', $term)
                  ->orWhere('email', 'LIKE', $term)
                  ->orWhere('cnic', 'LIKE', $term)
                  ->orWhere('city', 'LIKE', $term)
                  ->orWhere('phone', 'LIKE', $term);
            });
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'users' => $users,
        ]);
    }

    /**
     * Show single user details with complete activity history.
     */
    public function show($id): JsonResponse
    {
        $user = User::withCount(['bloodRequests', 'donations', 'receivedDonations'])
            ->with([
                'donations' => function ($q) {
                    $q->with('recipient:id,name,blood_group,hospital_name')
                      ->orderBy('donation_date', 'desc');
                },
                'receivedDonations' => function ($q) {
                    $q->with('donor:id,name,blood_group')
                      ->orderBy('donation_date', 'desc');
                },
                'bloodRequests' => function ($q) {
                    $q->orderBy('created_at', 'desc');
                },
            ])
            ->findOrFail($id);

        $totalUnitsDonated = (int) $user->donations()->sum('units');
        $user->setAttribute('total_units_donated', $totalUnitsDonated);

        return response()->json([
            'user' => $user,
        ]);
    }

    /**
     * Update user details and activation status.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name'              => ['required', 'string', 'max:150'],
            'email'             => ['required', 'email', Rule::unique('users')->ignore($user->id)->where('role', $request->input('role', $user->role))],
            'role'              => ['required', 'string', 'in:donor,recipient,admin'],
            'blood_group'       => ['required', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'city'              => ['required', 'string', 'max:100'],
            'phone'             => ['required', 'string', 'regex:/^03[0-9]{9}$/'],
            'whatsapp_number'   => ['nullable', 'string', 'regex:/^03[0-9]{9}$/'],
            'cnic'              => ['required', 'string', 'regex:/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/'],
            'is_active'         => ['required', 'boolean'],
            'willing_to_donate' => ['nullable', 'boolean'],
        ]);

        $user->update($validated);

        return response()->json([
            'message' => 'User profile updated successfully.',
            'user'    => $user,
        ]);
    }

    /**
     * Delete user with integrity protection and cascade.
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        $currentUser = $request->user();

        if ((int) $id === (int) $currentUser->id) {
            return response()->json([
                'message' => 'Security restriction: You cannot delete your own administrative account.',
            ], 422);
        }

        $user = User::findOrFail($id);

        DB::transaction(function () use ($user) {
            // Cascade delete user alerts, requests, and unlinked donations
            DonorAlert::where('donor_id', $user->id)->delete();
            BloodRequest::where('user_id', $user->id)->delete();
            Donation::where('user_id', $user->id)->orWhere('recipient_id', $user->id)->delete();

            $user->delete();
        });

        return response()->json([
            'message' => 'User account and associated records deleted successfully.',
        ]);
    }
}
