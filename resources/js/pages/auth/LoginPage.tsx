import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [role, setRole] = useState<UserRole>('donor');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    const successMessage = (location.state as any)?.message;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);
        setFieldErrors({});

        try {
            const res = await login({
                email,
                password,
                role,
                remember,
            });

            if (res.user?.role === 'admin') {
                navigate('/admin/overview');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            if (err.data?.requires_otp) {
                navigate(`/verify-otp?email=${encodeURIComponent(err.data.email)}&role=${err.data.role}`);
                return;
            }

            setErrorMessage(err.message || 'Login failed. Please check your credentials.');
            if (err.errors) {
                setFieldErrors(err.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    const getPortalTitle = () => {
        if (role === 'donor') return 'Donor Login';
        if (role === 'recipient') return 'Recipient Login';
        return 'Admin Login';
    };

    return (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center py-5 auth-page-bg">
            <div className="w-100" style={{ maxWidth: '420px', margin: '0 16px' }}>
                <div className="white-card overflow-hidden shadow-sm" style={{ borderRadius: '16px' }}>
                    {/* Dark Navy Header Section (Matching Screenshot) */}
                    <div className="card-header-navy">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                            style={{ width: '48px', height: '48px', backgroundColor: 'rgba(220, 53, 69, 0.25)' }}
                        >
                            <i className="bi bi-shield-lock text-danger fs-4"></i>
                        </div>
                        <h3>{getPortalTitle()}</h3>
                        <p className="subtitle">Secure Login Portal</p>
                    </div>

                    {/* White Form Card Body */}
                    <div className="p-4 p-md-4">
                        {successMessage && (
                            <div className="alert alert-success d-flex align-items-center py-2 small mb-3">
                                <i className="bi bi-check-circle-fill me-2 fs-6"></i>
                                <div>{successMessage}</div>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="alert alert-danger d-flex align-items-center py-2 small mb-3">
                                <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
                                <div>{errorMessage}</div>
                            </div>
                        )}

                        {/* Role Selector: I AM A */}
                        <div className="text-center mb-3">
                            <span className="small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>
                                I AM A
                            </span>
                            <div className="d-flex gap-2 mt-2">
                                <button
                                    type="button"
                                    className={`btn flex-grow-1 py-2 fw-bold small rounded-3 d-flex flex-column align-items-center ${
                                        role === 'donor'
                                            ? 'btn-danger text-white'
                                            : 'btn-outline-secondary bg-white text-dark border'
                                    }`}
                                    onClick={() => setRole('donor')}
                                >
                                    <i className="bi bi-heart-pulse mb-1"></i>
                                    <span>Donor</span>
                                </button>
                                <button
                                    type="button"
                                    className={`btn flex-grow-1 py-2 fw-bold small rounded-3 d-flex flex-column align-items-center ${
                                        role === 'recipient'
                                            ? 'btn-danger text-white'
                                            : 'btn-outline-secondary bg-white text-dark border'
                                    }`}
                                    onClick={() => setRole('recipient')}
                                >
                                    <i className="bi bi-droplet mb-1"></i>
                                    <span>Recipient</span>
                                </button>
                                <button
                                    type="button"
                                    className={`btn flex-grow-1 py-2 fw-bold small rounded-3 d-flex flex-column align-items-center ${
                                        role === 'admin'
                                            ? 'btn-danger text-white'
                                            : 'btn-outline-secondary bg-white text-dark border'
                                    }`}
                                    onClick={() => setRole('admin')}
                                >
                                    <i className="bi bi-shield-lock mb-1"></i>
                                    <span>Admin</span>
                                </button>
                            </div>
                        </div>

                        {/* Yellow SOP Box (Matching Screenshot) */}
                        <div className="alert-sop">
                            <div className="title">
                                <i className="bi bi-exclamation-triangle-fill"></i>
                                Important Disclaimer & SOPs:
                            </div>
                            <ul>
                                <li><strong>Always</strong> test blood medically before donating or receiving.</li>
                                <li><strong>Verify</strong> the identity of the person (Check original CNIC).</li>
                                <li>Ensure you are donating to a deserving and verified patient.</li>
                                <li>BloodConnect is a connecting platform and holds no medical liability.</li>
                            </ul>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {/* Email */}
                            <div className="mb-3">
                                <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setEmail(val);
                                        if (val.trim().toLowerCase() === 'admin@bloodconnect.example.com') {
                                            setRole('admin');
                                        }
                                    }}
                                    required
                                />
                                {fieldErrors.email && (
                                    <div className="invalid-feedback">{fieldErrors.email[0]}</div>
                                )}
                            </div>

                            {/* Password */}
                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                    <label className="form-label small fw-bold text-muted text-uppercase m-0" style={{ fontSize: '0.75rem' }}>
                                        Password
                                    </label>
                                    <Link to="/forgot-password" className="small text-danger text-decoration-none fw-bold" style={{ fontSize: '0.75rem' }}>
                                        Forgot?
                                    </Link>
                                </div>
                                <div className="input-group">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setShowPassword(!showPassword)}
                                        tabIndex={-1}
                                    >
                                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                    </button>
                                </div>
                                {fieldErrors.password && (
                                    <div className="invalid-feedback d-block">{fieldErrors.password[0]}</div>
                                )}
                            </div>

                            {/* Stay logged in checkbox */}
                            <div className="form-check mb-4">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="rememberMe"
                                    checked={remember}
                                    onChange={(e) => setRemember(e.target.checked)}
                                />
                                <label className="form-check-label small text-muted" htmlFor="rememberMe">
                                    Stay logged in on this device
                                </label>
                            </div>

                            {/* Sign In Button */}
                            <button
                                type="submit"
                                className="btn btn-danger w-100 py-2 fw-bold"
                                style={{ borderRadius: '8px' }}
                                disabled={loading}
                            >
                                {loading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>

                        <div className="text-center mt-3 pt-3 border-top small text-muted">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-danger fw-bold text-decoration-none">
                                Create a Profile
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
