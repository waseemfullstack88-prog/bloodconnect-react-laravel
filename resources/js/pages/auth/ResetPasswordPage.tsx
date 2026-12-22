import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';

export const ResetPasswordPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get('token') || '';
    const emailParam = searchParams.get('email') || '';

    const [email, setEmail] = useState(emailParam);
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);

        try {
            const res = await api.post('/api/v1/auth/reset-password', {
                token,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });

            navigate('/login', {
                state: { message: res.message || 'Password reset successfully! You can now sign in.' },
            });
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to reset password. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 flex-grow-1 d-flex align-items-center justify-content-center">
            <div className="glass-card p-4 p-md-5 border-0 shadow-lg text-center" style={{ maxWidth: '460px', width: '100%' }}>
                <div className="badge-blood-group mx-auto mb-3" style={{ width: '56px', height: '56px', fontSize: '1.4rem' }}>
                    <i className="bi bi-shield-check"></i>
                </div>

                <h2 className="fw-bold display-font mb-2">Create New Password</h2>
                <p className="text-muted small mb-4">Choose a strong, secure password for your account</p>

                {errorMessage && (
                    <div className="alert alert-danger py-2 small mb-3 text-start">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="text-start">
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label small fw-bold text-muted">New Password (Min 8 Characters)</label>
                        <div className="input-group">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="form-control"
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
                                title={showPassword ? 'Hide password' : 'Show password'}
                            >
                                <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                            </button>
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted">Confirm New Password</label>
                        <div className="input-group">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                className="form-control"
                                placeholder="••••••••"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                tabIndex={-1}
                                title={showConfirmPassword ? 'Hide password' : 'Show password'}
                            >
                                <i className={`bi ${showConfirmPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-premium w-100 py-3 mb-3"
                        disabled={loading}
                    >
                        {loading ? 'Updating Password...' : 'Reset Password & Sign In'}
                    </button>

                    <div className="text-center mt-3 pt-3 border-top">
                        <Link to="/login" className="small text-danger text-decoration-none fw-bold">
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};
