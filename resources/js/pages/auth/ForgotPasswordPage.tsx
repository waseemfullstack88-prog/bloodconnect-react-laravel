import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);

        try {
            await api.post('/api/v1/auth/forgot-password', { email });
            setSubmitted(true);
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to request password reset.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 flex-grow-1 d-flex align-items-center justify-content-center">
            <div className="glass-card p-4 p-md-5 border-0 shadow-lg text-center" style={{ maxWidth: '460px', width: '100%' }}>
                <div className="badge-blood-group mx-auto mb-3" style={{ width: '56px', height: '56px', fontSize: '1.4rem' }}>
                    <i className="bi bi-key-fill"></i>
                </div>

                <h2 className="fw-bold display-font mb-2">Reset Password</h2>
                <p className="text-muted small mb-4">
                    Enter your registered email and we'll dispatch a secure password reset link.
                </p>

                {submitted ? (
                    <div className="text-start">
                        <div className="alert alert-success d-flex align-items-center py-3 mb-4" role="alert">
                            <i className="bi bi-check-circle-fill me-3 fs-4"></i>
                            <div className="small">
                                If an account exists with <strong>{email}</strong>, a password reset link has been dispatched.
                            </div>
                        </div>

                        {/* Spam / Junk Notice */}
                        <div className="alert alert-warning py-2 px-3 small d-flex align-items-center mb-4">
                            <i className="bi bi-envelope-exclamation-fill text-warning fs-5 me-2 flex-shrink-0"></i>
                            <div>
                                Didn't see the email? Please <strong>check your Spam / Junk folder</strong>.
                            </div>
                        </div>


                        <Link to="/login" className="btn btn-outline-secondary w-100 py-2">
                            Return to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="text-start">
                        {errorMessage && (
                            <div className="alert alert-danger py-2 small mb-3">
                                {errorMessage}
                            </div>
                        )}

                        <div className="mb-4">
                            <label className="form-label small fw-bold text-muted">Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-premium w-100 py-3 mb-3"
                            disabled={loading}
                        >
                            {loading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
                        </button>

                        <div className="text-center mt-3 pt-3 border-top">
                            <Link to="/login" className="small text-danger text-decoration-none fw-bold">
                                <i className="bi bi-arrow-left me-1"></i> Back to Sign In
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};
