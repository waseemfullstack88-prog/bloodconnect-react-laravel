import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

interface ContactSettings {
    contact_email: string;
    contact_phone: string;
    contact_whatsapp: string;
    contact_address: string;
}

export const AdminSettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<ContactSettings>({
        contact_email: '',
        contact_phone: '',
        contact_whatsapp: '',
        contact_address: '',
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const res = await api.get<{ settings: ContactSettings }>('/api/v1/admin/settings');
            if (res && res.settings) {
                setSettings({
                    contact_email: res.settings.contact_email || '',
                    contact_phone: res.settings.contact_phone || '',
                    contact_whatsapp: res.settings.contact_whatsapp || '',
                    contact_address: res.settings.contact_address || '',
                });
            }
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to fetch platform settings.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setSettings((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccessMessage(null);
        setErrorMessage(null);

        try {
            const res = await api.put<{ message: string; settings: ContactSettings }>(
                '/api/v1/admin/settings',
                settings
            );

            setSuccessMessage(res.message || 'Settings updated successfully.');

            // Notify global layout and footer in real-time
            window.dispatchEvent(
                new CustomEvent('bloodconnect:settings-updated', { detail: res.settings || settings })
            );
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to update settings. Please check your inputs.');
        } finally {
            setSaving(false);
        }
    };

    // Helper for clean WhatsApp link preview

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-gear-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Platform Settings</h2>
                        </div>
                        <p className="text-muted small mb-0">Platform contact info, helpline, and public footer configuration</p>
                    </div>
                    <Link
                        to="/admin/overview"
                        className="btn btn-outline-secondary rounded-pill px-4 fw-semibold text-decoration-none shadow-sm"
                        style={{ borderColor: '#ced4da', color: '#495057', backgroundColor: '#ffffff' }}
                    >
                        ← Back to Dashboard
                    </Link>
                </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading settings...</span>
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {/* Left Column: Settings Form */}
                    <div className="col-lg-7">
                        <div className="glass-card p-4 p-md-5 border-0 shadow-sm">
                            <div className="d-flex align-items-center mb-4">
                                <div className="badge-blood-group me-3" style={{ width: '48px', height: '48px', fontSize: '1.25rem' }}>
                                    <i className="bi bi-sliders"></i>
                                </div>
                                <div>
                                    <h4 className="fw-bold mb-0">Platform Contact & Helpline</h4>
                                    <p className="text-muted small m-0">
                                        Update the public support email, WhatsApp helpline, and headquarters info displayed across the platform.
                                    </p>
                                </div>
                            </div>

                            {successMessage && (
                                <div className="alert alert-success d-flex align-items-center py-2 mb-4" role="alert">
                                    <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                                    <div className="small">{successMessage}</div>
                                </div>
                            )}

                            {errorMessage && (
                                <div className="alert alert-danger d-flex align-items-center py-2 mb-4" role="alert">
                                    <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                                    <div className="small">{errorMessage}</div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                {/* Support Email */}
                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-dark d-flex align-items-center">
                                        <i className="bi bi-envelope-fill text-danger me-2"></i>
                                        Support / Contact Email <span className="text-danger ms-1">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="contact_email"
                                        className="form-control"
                                        placeholder="e.g. contact@bloodconnect.example.com"
                                        value={settings.contact_email}
                                        onChange={handleChange}
                                        required
                                    />
                                    <div className="form-text small">
                                        Public contact email shown in the footer and help sections.
                                    </div>
                                </div>

                                {/* Helpline Phone Number */}
                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-dark d-flex align-items-center">
                                        <i className="bi bi-telephone-fill text-primary me-2"></i>
                                        Helpline Phone Number <span className="text-danger ms-1">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="contact_phone"
                                        className="form-control"
                                        placeholder="e.g. +923000000000"
                                        value={settings.contact_phone}
                                        onChange={handleChange}
                                        required
                                    />
                                    <div className="form-text small">
                                        Official helpline phone for blood donation inquiries.
                                    </div>
                                </div>

                                {/* WhatsApp Number */}
                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-dark d-flex align-items-center">
                                        <i className="bi bi-whatsapp text-success me-2"></i>
                                        WhatsApp Helpline Number
                                    </label>
                                    <input
                                        type="text"
                                        name="contact_whatsapp"
                                        className="form-control"
                                        placeholder="e.g. +923000000000"
                                        value={settings.contact_whatsapp}
                                        onChange={handleChange}
                                    />
                                    <div className="form-text small">
                                        Visitors can click to start an instant WhatsApp chat on this number.
                                    </div>
                                </div>

                                {/* Address / Location */}
                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-dark d-flex align-items-center">
                                        <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                                        Coverage & Location Note
                                    </label>
                                    <input
                                        type="text"
                                        name="contact_address"
                                        className="form-control"
                                        placeholder="e.g. Online Blood Donation System — Pakistan"
                                        value={settings.contact_address}
                                        onChange={handleChange}
                                    />
                                    <div className="form-text small">
                                        Physical office address or platform national coverage statement.
                                    </div>
                                </div>

                                <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={fetchSettings}
                                        disabled={saving}
                                    >
                                        Reset Changes
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-premium px-4"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Saving Settings...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-check2-circle me-2"></i>
                                                Save Settings
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Column: Real-Time Live Preview */}
                    <div className="col-lg-5">
                        <div className="glass-card p-4 border-0 shadow-sm sticky-top" style={{ top: '90px' }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <h6 className="fw-bold m-0 text-muted text-uppercase tracking-wider">
                                    <i className="bi bi-eye-fill me-2 text-primary"></i> Live Preview
                                </h6>
                                <span className="badge bg-success-subtle text-success border border-success-subtle">
                                    Updates As You Type
                                </span>
                            </div>

                            <p className="small text-muted mb-3">
                                This shows exactly how your contact section appears to every visitor across all pages:
                            </p>

                            {/* Simulated Footer Block */}
                            <div
                                className="p-4 rounded-3 text-white"
                                style={{ backgroundColor: '#1D3557', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)' }}
                            >
                                <h6 className="text-white fw-bold mb-3 border-bottom border-secondary pb-2">
                                    Contact Us
                                </h6>

                                <div className="small text-white-50 mb-2 d-flex align-items-center">
                                    <i className="bi bi-envelope-fill me-2 text-danger fs-6"></i>
                                    <span className="text-white text-break">
                                        {settings.contact_email || 'contact@bloodconnect.example.com'}
                                    </span>
                                </div>

                                <div className="small text-white-50 mb-2 d-flex align-items-center">
                                    <i className="bi bi-whatsapp me-2 text-success fs-6"></i>
                                    <span className="text-white">
                                        {settings.contact_whatsapp || settings.contact_phone || '+923000000000'}
                                    </span>
                                </div>

                                <div className="small text-white-50 d-flex align-items-center">
                                    <i className="bi bi-geo-alt-fill me-2 text-danger fs-6"></i>
                                    <span className="text-white-50">
                                        {settings.contact_address || 'Online Blood Donation System — Pakistan'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </div>
        </div>
    );
};
