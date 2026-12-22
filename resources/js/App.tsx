import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

// Public Pages
import { FindDonorsPage } from './pages/public/FindDonorsPage';
import { HomePage } from './pages/public/HomePage';
import { StoriesPage } from './pages/public/StoriesPage';
import { MailViewerPage } from './pages/public/MailViewerPage';

// Auth Pages
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyOtpPage } from './pages/auth/VerifyOtpPage';

// User Dashboard & Flows
import { DashboardRouter } from './pages/dashboard/DashboardRouter';
import { DonationHistoryPage } from './pages/donations/DonationHistoryPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { CreateRequestPage } from './pages/requests/CreateRequestPage';

// Admin Portal
import { AdminDonationsPage } from './pages/admin/AdminDonationsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminStoriesPage } from './pages/admin/AdminStoriesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';


export const App: React.FC = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <div className="d-flex flex-column min-vh-100">
                    <Navbar />

                    <main className="flex-grow-1 d-flex flex-column">
                        <Routes>
                            {/* Public */}
                            <Route path="/" element={<HomePage />} />
                            <Route path="/donors" element={<FindDonorsPage />} />
                            <Route path="/stories" element={<StoriesPage />} />
                            <Route path="/inbox" element={<MailViewerPage />} />

                            {/* Authentication */}
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/verify-otp" element={<VerifyOtpPage />} />
                            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                            <Route path="/reset-password" element={<ResetPasswordPage />} />

                            {/* Authenticated User Flows */}
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute>
                                        <DashboardRouter />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/requests/create"
                                element={
                                    <ProtectedRoute>
                                        <CreateRequestPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/donations/history"
                                element={
                                    <ProtectedRoute>
                                        <DonationHistoryPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/profile"
                                element={
                                    <ProtectedRoute>
                                        <ProfilePage />
                                    </ProtectedRoute>
                                }
                            />

                            {/* Admin Portal */}
                            <Route
                                path="/admin/overview"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminOverviewPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/users"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminUsersPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/requests"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminRequestsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/donations"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminDonationsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/reports"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminReportsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/stories"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminStoriesPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/admin/settings"
                                element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminSettingsPage />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Catch-all redirect */}
                            <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
                            <Route path="*" element={<HomePage />} />
                        </Routes>
                    </main>

                    <Footer />
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
};
