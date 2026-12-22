import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { PAKISTAN_CITIES } from '../../constants/cities';

export const ProfilePage: React.FC = () => {
    const { user, refreshUser } = useAuth();

    const [phone, setPhone] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [city, setCity] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const isRecipient = user?.role === 'recipient';
    const [customCity, setCustomCity] = useState('');

    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    useEffect(() => {
        if (user) {
            setPhone(user.phone || '');
            setWhatsappNumber(user.whatsapp_number || user.phone || '');
            if (user.city) {
                if (PAKISTAN_CITIES.includes(user.city)) {
                    setCity(user.city);
                    setCustomCity('');
                } else {
                    setCity('__other__');
                    setCustomCity(user.city);
                }
            } else {
                setCity('');
                setCustomCity('');
            }
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSuccessMessage(null);
        setErrorMessage(null);
        setFieldErrors({});

        const finalCity = (city === '__other__' ? customCity.trim() : city).trim();
        if (!isRecipient && !finalCity) {
            setErrorMessage('Please select or enter your city.');
            setLoading(false);
            return;
        }

        try {
            const passwordPart = newPassword
                ? { current_password: currentPassword, password: newPassword, password_confirmation: confirmPassword }
                : {};
            const res = await api.put(
                '/api/v1/profile',
                isRecipient
                    ? { phone, ...passwordPart }
                    : {
                          name: user?.name,
                          blood_group: user?.blood_group,
                          phone,
                          whatsapp_number: whatsappNumber,
                          city: finalCity,
                          ...passwordPart,
                      }
            );
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccessMessage(res.message || 'Profile updated successfully!');
            await refreshUser();
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to update profile.');
            if (err.errors) {
                setFieldErrors(err.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    const getInitials = (fullName?: string) => {
        if (!fullName) return 'U';
        const parts = fullName.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return fullName.slice(0, 2).toUpperCase();
    };

    return (
        <div className="container py-5 flex-grow-1">
            {/* Header (Matching Screenshot 6) */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold m-0 d-flex align-items-center">
                        <i className="bi bi-person-gear text-danger me-2"></i> Edit Profile
                    </h2>
                    <p className="text-muted small m-0">{isRecipient ? "You can change only your phone number and password" : "Update your personal information"}</p>
                </div>
                <Link to="/dashboard" className="btn-outline-pill">
                    ← Dashboard
                </Link>
            </div>

            {/* Centered White Profile Card */}
            <div className="row justify-content-center">
                <div className="col-lg-7 col-xl-6">
                    <div className="white-card p-4 p-md-5 text-center">
                        {/* Red Circle Avatar */}
                        <div
                            className="avatar-initials-red mx-auto mb-3"
                            style={{ width: '76px', height: '76px', fontSize: '1.85rem' }}
                        >
                            {getInitials(user?.name)}
                        </div>

                        <h4 className="fw-bold mb-2">{user?.name}</h4>
                        <div className="mb-4">
                            <span className="badge bg-danger rounded-pill px-3 py-1 me-2">
                                {user?.blood_group}
                            </span>
                            <span className="badge bg-dark rounded-pill px-3 py-1">
                                {user?.role === 'admin' ? 'Admin' : user?.role === 'donor' ? 'Donor' : 'Recipient'}
                            </span>
                        </div>

                        {successMessage && (
                            <div className="alert alert-success d-flex align-items-center py-2 small mb-3 text-start">
                                <i className="bi bi-check-circle-fill me-2 fs-6"></i>
                                <div>{successMessage}</div>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="alert alert-danger d-flex align-items-center py-2 small mb-3 text-start">
                                <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
                                <div>{errorMessage}</div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="text-start">
                            <div className="row g-3">
                                {/* Full Name (Locked) */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">
                                        Full Name <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control bg-light"
                                        value={user?.name || ''}
                                        readOnly
                                    />
                                </div>

                                {/* Email (Locked) */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">
                                        Email <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="email"
                                        className="form-control bg-light"
                                        value={user?.email || ''}
                                        readOnly
                                    />
                                </div>

                                {/* Blood Group (Locked) */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">
                                        Blood Group <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control bg-light"
                                        value={user?.blood_group || ''}
                                        readOnly
                                    />
                                </div>

                                {/* City (All Cities of Pakistan + Custom option) */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark">
                                        City *
                                    </label>
                                    <select
                                        className="form-select"
                                        disabled={isRecipient}
                                        value={city}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setCity(val);
                                            if (val !== '__other__') {
                                                setCustomCity('');
                                            }
                                        }}
                                        required
                                    >
                                        <option value="">Select City</option>
                                        {PAKISTAN_CITIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                        <option value="__other__">✍️ Other (Write city name)...</option>
                                    </select>
                                    {city === '__other__' && (
                                        <div className="mt-2">
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    placeholder="Enter your city name..."
                                                    value={customCity}
                                                    onChange={(e) => setCustomCity(e.target.value)}
                                                    autoFocus
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={() => { setCity(''); setCustomCity(''); }}
                                                    title="Back to list"
                                                >
                                                    ← List
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Date of Birth (Locked) */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">
                                        Date of Birth <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control bg-light"
                                        value={user?.dob || 'dd/mm/yyyy'}
                                        readOnly
                                    />
                                </div>

                                {/* Phone */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-dark">
                                        Phone *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.phone ? 'is-invalid' : ''}`}
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                    />
                                    {fieldErrors.phone && <div className="invalid-feedback">{fieldErrors.phone[0]}</div>}
                                </div>

                                {/* WhatsApp */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-dark">
                                        WhatsApp *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.whatsapp_number ? 'is-invalid' : ''} ${isRecipient ? 'bg-light' : ''}`}
                                        value={isRecipient ? phone : whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value)}
                                        readOnly={isRecipient}
                                        required
                                    />
                                    {fieldErrors.whatsapp_number && <div className="invalid-feedback">{fieldErrors.whatsapp_number[0]}</div>}
                                </div>

                                {/* CNIC (Locked) */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">
                                        CNIC <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control bg-light"
                                        value={user?.cnic || ''}
                                        readOnly
                                    />
                                </div>

                                {/* Father's Name (Locked) */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">
                                        Father's Name <i className="bi bi-lock-fill text-muted small ms-1"></i>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control bg-light"
                                        placeholder="Not provided"
                                        value=""
                                        readOnly
                                    />
                                </div>
                                {/* Change password */}
                                <div className="col-12 pt-2">
                                    <h6 className="fw-bold text-dark mb-1"><i className="bi bi-key-fill text-danger me-1"></i> Change Password</h6>
                                    <p className="small text-muted mb-2">Leave blank to keep your current password.</p>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark">Current Password</label>
                                    <input type="password" className={`form-control ${fieldErrors.current_password ? 'is-invalid' : ''}`}
                                        value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
                                    {fieldErrors.current_password && <div className="invalid-feedback">{fieldErrors.current_password[0]}</div>}
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark">New Password</label>
                                    <input type="password" className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                                        value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} autoComplete="new-password" />
                                    {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password[0]}</div>}
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark">Confirm New Password</label>
                                    <input type="password" className="form-control"
                                        value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-danger w-100 py-2 mt-4 fw-bold"
                                style={{ borderRadius: '8px' }}
                                disabled={loading}
                            >
                                <i className="bi bi-check-circle me-2"></i>
                                {loading ? 'Saving Changes...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};
