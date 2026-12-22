<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Requests\Auth\VerifyOtpRequest;
use App\Mail\PasswordResetMail;
use App\Mail\RegistrationOtpMail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * Register a new donor or recipient account and dispatch 6-digit OTP.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::create([
            'name'               => $validated['name'],
            'email'              => $validated['email'],
            'password'           => $validated['password'], // Auto-hashed via model cast
            'role'               => $validated['role'],
            'blood_group'        => $validated['blood_group'],
            'phone'              => $validated['phone'],
            'whatsapp_number'    => $validated['whatsapp_number'] ?? $validated['phone'],
            'cnic'               => $validated['cnic'],
            'city'               => $validated['city'],
            'dob'                => $validated['dob'] ?? null,
            'last_donation_date' => $validated['last_donation_date'] ?? null,
            'needs_blood_for'    => $validated['needs_blood_for'] ?? null,
            'patient_cnic'       => $validated['patient_cnic'] ?? null,
            'willing_to_donate'  => (bool) ($validated['willing_to_donate'] ?? false),
            'is_active'          => true,
            'email_verified_at'  => null, // Requires OTP verification
        ]);

        $otp = $user->generateOtp();

        // Send OTP mail
        try {
            Mail::to($user->email)->send(new RegistrationOtpMail($user, $otp));
        } catch (\Throwable $e) {
            // Logged in Mail build, continue
        }

        return response()->json([
            'message'      => 'Registration successful! A 6-digit verification code has been dispatched to your email.',
            'requires_otp' => true,
            'email'        => $user->email,
            'role'         => $user->role,
        ], 201);
    }

    /**
     * Verify the 6-digit OTP and activate account.
     */
    public function verifyOtp(VerifyOtpRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)
            ->where('role', $request->role)
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'No account found matching this email and role.',
            ], 404);
        }

        if ($user->email_verified_at !== null) {
            return response()->json([
                'message' => 'Your account is already verified. You may proceed to log in.',
            ], 200);
        }

        if (!$user->otp_code || !$user->otp_expires_at) {
            return response()->json([
                'message' => 'No active OTP verification code found. Please request a new code.',
            ], 422);
        }

        if (Carbon::now()->gt($user->otp_expires_at)) {
            return response()->json([
                'message' => 'Your verification code has expired. Please request a new code.',
            ], 422);
        }

        if (trim($user->otp_code) !== trim($request->otp)) {
            return response()->json([
                'message' => 'The verification code provided is incorrect. Please check your email and try again.',
            ], 422);
        }

        // Successfully verified
        $user->update([
            'email_verified_at' => now(),
            'otp_code'          => null,
            'otp_expires_at'    => null,
        ]);

        return response()->json([
            'message' => 'Email verified successfully! You can now log in to your account.',
            'status'  => 'verified',
        ]);
    }

    /**
     * Resend verification OTP code with rate limit cooldown.
     */
    public function resendOtp(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
            'role'  => ['required', 'string', 'in:donor,recipient'],
        ]);

        $user = User::where('email', $request->email)
            ->where('role', $request->role)
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'No account found matching this email and role.',
            ], 404);
        }

        if ($user->email_verified_at !== null) {
            return response()->json([
                'message' => 'Your account is already verified.',
            ], 200);
        }

        $otp = $user->generateOtp();

        try {
            Mail::to($user->email)->send(new RegistrationOtpMail($user, $otp));
        } catch (\Throwable $e) {}

        return response()->json([
            'message' => 'A new 6-digit verification code has been dispatched to your email.',
        ]);
    }

    /**
     * Authenticate user with role-specific selection.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $email = strtolower(trim($request->email));
        $password = (string) $request->password;

        // 1. Try finding user matching the exact email and selected role
        $user = null;
        if ($request->filled('role')) {
            $user = User::where('email', $email)
                ->where('role', $request->role)
                ->first();
        }

        // 2. Smart role fallback: If not found with selected role tab,
        // search by email across all roles (e.g. admin who left 'donor' tab active)
        if (!$user) {
            $user = User::where('email', $email)->first();
        }

        // 3. Password check using hashed credentials
        $isPasswordValid = $user && Hash::check($password, $user->password);

        if (!$user || !$isPasswordValid) {
            return response()->json([
                'message' => 'The provided credentials do not match our records.',
                'errors'  => [
                    'email' => ['The provided credentials do not match our records.'],
                ],
            ], 422);
        }

        // Check verification for non-admin accounts
        if ($user->role !== 'admin' && is_null($user->email_verified_at)) {
            return response()->json([
                'message'      => 'Your account is pending verification. Please verify your email with the 6-digit code.',
                'requires_otp' => true,
                'email'        => $user->email,
                'role'         => $user->role,
            ], 403);
        }

        if (!$user->is_active) {
            return response()->json([
                'message' => 'Your account has been deactivated by the system administrator.',
            ], 403);
        }

        // Log the user in via standard session authentication
        Auth::login($user, (bool) $request->boolean('remember'));
        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        return response()->json([
            'message' => 'Login successful.',
            'user'    => $this->transformUser($user),
        ]);
    }

    /**
     * Terminate the authenticated session.
     */
    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    /**
     * Retrieve the current authenticated user context.
     */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['user' => null]);
        }

        return response()->json([
            'user' => $this->transformUser($user),
        ]);
    }

    /**
     * Send password reset link/token.
     */
    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if ($user) {
            $token = Str::random(60);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token'      => Hash::make($token),
                    'created_at' => now(),
                ]
            );

            try {
                Mail::to($user->email)->send(new PasswordResetMail($user, $token));
            } catch (\Throwable $e) {}
        }

        // Return generic success to avoid email enumeration
        return response()->json([
            'message' => 'If an account exists with this email address, a password reset link has been sent.',
        ]);
    }

    /**
     * Reset password using token.
     */
    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->first();

        if (!$record || !Hash::check($request->token, $record->token)) {
            return response()->json([
                'message' => 'This password reset token is invalid or has expired.',
                'errors'  => [
                    'token' => ['This password reset token is invalid or has expired.'],
                ],
            ], 422);
        }

        // Check 60-minute token expiration
        if (Carbon::parse($record->created_at)->addMinutes(60)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json([
                'message' => 'This password reset token has expired. Please request a new link.',
                'errors'  => [
                    'token' => ['This password reset token has expired.'],
                ],
            ], 422);
        }

        // Update password for all roles under this email
        User::where('email', $request->email)->update([
            'password' => Hash::make($request->password),
        ]);

        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json([
            'message' => 'Your password has been reset successfully. You may now log in.',
        ]);
    }

    private function transformUser(User $user): array
    {
        $unreadAlertsCount = 0;
        if ($user->canDonate()) {
            $unreadAlertsCount = $user->donorAlerts()->unread()->count();
        }

        return [
            'id'                   => $user->id,
            'name'                 => $user->name,
            'email'                => $user->email,
            'role'                 => $user->role,
            'blood_group'          => $user->blood_group,
            'phone'                => $user->phone,
            'whatsapp_number'      => $user->whatsapp_number,
            'cnic'                 => $user->cnic,
            'city'                 => $user->city,
            'last_donation_date'   => $user->last_donation_date?->format('Y-m-d'),
            'is_eligible'          => $user->is_eligible,
            'days_until_eligible'  => $user->days_until_eligible,
            'recovery_percentage'  => $user->recovery_percentage,
            'willing_to_donate'    => $user->willing_to_donate,
            'needs_blood_for'      => $user->needs_blood_for,
            'patient_cnic'         => $user->patient_cnic,
            'unread_alerts_count'  => $unreadAlertsCount,
        ];
    }
}
