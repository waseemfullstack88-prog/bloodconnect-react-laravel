<?php

use App\Http\Controllers\Api\V1\Admin\AdminBloodRequestController;
use App\Http\Controllers\Api\V1\Admin\AdminDonationController;
use App\Http\Controllers\Api\V1\Admin\AdminOverviewController;
use App\Http\Controllers\Api\V1\Admin\AdminReportController;
use App\Http\Controllers\Api\V1\Admin\AdminSettingController;
use App\Http\Controllers\Api\V1\Admin\AdminStoryController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BloodRequestController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DirectBloodRequestController;
use App\Http\Controllers\Api\V1\DonationController;
use App\Http\Controllers\Api\V1\DonorAlertController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\PublicController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Versioned API Routes (v1)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // 1. Public Endpoints
    Route::prefix('public')->group(function () {
        Route::get('/stats', [PublicController::class, 'stats']);
        Route::get('/donors', [PublicController::class, 'donors']);
        Route::get('/stories', [PublicController::class, 'stories']);
        Route::get('/settings', [PublicController::class, 'settings']);
        Route::get('/inbox', [PublicController::class, 'inbox']);
    });

    // 2. Authentication Endpoints (Sanctum SPA Session)
    Route::prefix('auth')->group(function () {
        Route::middleware('throttle:10,1')->group(function () {
            Route::post('/register', [AuthController::class, 'register']);
            Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
            Route::post('/resend-otp', [AuthController::class, 'resendOtp']);
            Route::post('/login', [AuthController::class, 'login']);
            Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
            Route::post('/reset-password', [AuthController::class, 'resetPassword']);
        });

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/user', [AuthController::class, 'user']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // 3. Authenticated User Endpoints
    Route::middleware('auth:sanctum')->group(function () {
        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Profile
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);

        // Blood Requests
        Route::post('/requests', [BloodRequestController::class, 'store']);
        Route::get('/requests/{id}', [BloodRequestController::class, 'show']);
        Route::post('/requests/{id}/cancel', [BloodRequestController::class, 'cancel']);

        // Direct Blood Requests (Recipient to Donor)
        Route::post('/direct-requests', [DirectBloodRequestController::class, 'store']);
        Route::get('/direct-requests/recipient', [DirectBloodRequestController::class, 'recipientIndex']);
        Route::get('/direct-requests/donor', [DirectBloodRequestController::class, 'donorIndex']);
        Route::patch('/direct-requests/{id}/status', [DirectBloodRequestController::class, 'updateStatus']);

        // Donations
        Route::post('/donations/confirm', [DonationController::class, 'confirm']);
        Route::post('/donations/external', [DonationController::class, 'reportExternal']);
        Route::get('/donations/history', [DonationController::class, 'history']);

        // Donor Alerts
        Route::post('/alerts/{id}/read', [DonorAlertController::class, 'markAsRead']);
        Route::post('/alerts/read-all', [DonorAlertController::class, 'markAllRead']);

        // 4. Admin Management Endpoints
        Route::prefix('admin')->middleware('role:admin')->group(function () {
            Route::get('/overview', [AdminOverviewController::class, 'index']);

            // User Management
            Route::get('/users', [AdminUserController::class, 'index']);
            Route::get('/users/{id}', [AdminUserController::class, 'show']);
            Route::put('/users/{id}', [AdminUserController::class, 'update']);
            Route::delete('/users/{id}', [AdminUserController::class, 'destroy']);

            // Blood Requests Moderation
            Route::get('/requests', [AdminBloodRequestController::class, 'index']);
            Route::patch('/requests/{id}/status', [AdminBloodRequestController::class, 'updateStatus']);

            // Donations Ledger
            Route::get('/donations', [AdminDonationController::class, 'index']);
            Route::patch('/donations/{id}/status', [AdminDonationController::class, 'updateStatus']);

            // Story Management
            Route::get('/stories', [AdminStoryController::class, 'index']);
            Route::post('/stories', [AdminStoryController::class, 'store']);
            Route::post('/stories/{id}/move', [AdminStoryController::class, 'move']);
            Route::delete('/stories/{id}', [AdminStoryController::class, 'destroy']);

            // Secure CSV Reports
            Route::get('/reports/download', [AdminReportController::class, 'download']);

            // Platform Contact & Helpline Settings
            Route::get('/settings', [AdminSettingController::class, 'index']);
            Route::put('/settings', [AdminSettingController::class, 'update']);
        });
    });

});
