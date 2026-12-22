import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';

export const VerifyOtpPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const email = searchParams.get('email') || '';
    const role = searchParams.get('role') || 'donor';

    const [otp, setOtp] = useState('');
    const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes
    const [resendCooldown, setResendCooldown] = useState(30);

    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // 15-minute countdown timer
    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    // Resend cooldown timer
    useEffect(() => {
        if (resendCooldown <= 0) return;
        const timer = setInterval(() => {
            setResendCooldown((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [resendCooldown]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            const res = await api.post('/api/v1/auth/verify-otp', {
                email,
                role,
                otp: otp.trim(),
            });

            // Redirect to login preserving existing behavior
            navigate('/login', {
                state: { message: res.message || 'Email verified successfully! You can now sign in.' },
            });
        } catch (err: any) {
            setErrorMessage(err.message || 'Invalid or expired verification code.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (resendCooldown > 0) return;
        setResending(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            const res = await api.post('/api/v1/auth/resend-otp', { email, role });
            setSuccessMessage(res.message || 'A new verification code has been dispatched.');
            setResendCooldown(60);
            setTimeLeft(15 * 60);
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to resend code. Please try again later.');
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="container py-5 flex-grow-1 d-flex align-items-center justify-content-center">
            <div className="glass-card p-4 p-md-5 border-0 shadow-lg text-center" style={{ maxWidth: '480px', width: '100%' }}>
                <div className="badge-blood-group mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '1.6rem' }}>
                    <i className="bi bi-shield-lock-fill"></i>
                </div>

                <h2 className="fw-bold display-font mb-2">Verify Your Account</h2>
                <p className="text-muted small mb-3">
                    We sent a 6-digit security verification code to:
                    <br />
                    <strong className="text-dark">{email || 'your email'}</strong>
                </p>

                {/* Spam / Junk Notice */}
                <div className="alert alert-warning py-2 px-3 small d-flex align-items-center mb-4 text-start">
                    <i className="bi bi-envelope-exclamation-fill text-warning fs-5 me-2 flex-shrink-0"></i>
                    <div>
                        Can't find the email in your inbox? <strong>Please check your Spam or Junk folder</strong>. Be sure to mark it as <em>"Not Spam"</em> so future emergency alerts reach your inbox.
                    </div>
                </div>


                {successMessage && (
                    <div className="alert alert-success d-flex align-items-center py-2" role="alert">
                        <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                        <div className="small text-start">{successMessage}</div>
                    </div>
                )}

                {errorMessage && (
                    <div className="alert alert-danger d-flex align-items-center py-2" role="alert">
                        <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                        <div className="small text-start">{errorMessage}</div>
                    </div>
                )}

                <form onSubmit={handleVerify}>
                    <div className="mb-4">
                        <label className="form-label small fw-bold text-muted d-block">Enter 6-Digit Code</label>
                        <input
                            type="text"
                            maxLength={6}
                            pattern="[0-9]{6}"
                            className="form-control text-center fs-2 fw-bold py-2 tracking-widest"
                            style={{ letterSpacing: '8px' }}
                            placeholder="••••••"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                            required
                            autoFocus
                        />
                        <div className="d-flex justify-content-between small text-muted mt-2">
                            <span>Code expires in:</span>
                            <span className={`fw-bold ${timeLeft < 120 ? 'text-danger' : 'text-dark'}`}>
                                <i className="bi bi-clock me-1"></i> {formatTime(timeLeft)}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-premium w-100 py-3 mb-3"
                        disabled={loading || otp.length !== 6}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Verifying Code...
                            </>
                        ) : (
                            'Verify & Activate Account'
                        )}
                    </button>
                </form>

                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                    <span className="small text-muted">Didn't receive the code?</span>
                    <button
                        type="button"
                        className="btn btn-sm btn-link text-danger text-decoration-none fw-bold"
                        onClick={handleResend}
                        disabled={resendCooldown > 0 || resending}
                    >
                        {resending ? 'Sending...' : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                    </button>
                </div>
            </div>
        </div>
    );
};
