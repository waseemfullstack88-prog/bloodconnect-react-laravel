import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { BloodRequest, DirectBloodRequest, DonorAlert } from '../../types';

interface DonorDashboardProps {
    initialData: any;
    onRefresh: () => void;
}

export const DonorDashboard: React.FC<DonorDashboardProps> = ({ initialData, onRefresh }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const donor = initialData?.donor || {};
    const stats = initialData?.stats || {};
    const matchingRequests: BloodRequest[] = initialData?.matching_requests || [];
    const directRequests: DirectBloodRequest[] = initialData?.direct_requests || [];
    const alerts: DonorAlert[] = initialData?.alerts || [];

    const [selectedRequestForDonation, setSelectedRequestForDonation] = useState<BloodRequest | null>(null);
    const [unitsDonated, setUnitsDonated] = useState(1);
    const [donationNotes, setDonationNotes] = useState('');
    const [agreedTruthful, setAgreedTruthful] = useState(false);

    const [submittingDonation, setSubmittingDonation] = useState(false);
    const [donationError, setDonationError] = useState<string | null>(null);
    const [successBanner, setSuccessBanner] = useState<string | null>(null);

    // Direct Request Action State
    const [updatingDirectId, setUpdatingDirectId] = useState<number | null>(null);

    const getInitials = (name?: string) => {
        if (!name) return '??';
        const clean = name.trim().replace(/[^a-zA-Z]/g, '');
        return clean.length >= 2 ? clean.substring(0, 2).toUpperCase() : (clean[0] || '?').toUpperCase();
    };

    const handleConfirmDonationSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRequestForDonation) return;

        setSubmittingDonation(true);
        setDonationError(null);

        try {
            const res = await api.post('/api/v1/donations/confirm', {
                blood_request_id: selectedRequestForDonation.id,
                units: unitsDonated,
                notes: donationNotes,
                agreed_truthful: agreedTruthful,
            });

            setSelectedRequestForDonation(null);
            setSuccessBanner(res.message || 'Donation confirmed successfully!');
            onRefresh();
        } catch (err: any) {
            setDonationError(err.message || 'Failed to record donation.');
        } finally {
            setSubmittingDonation(false);
        }
    };

    const handleUpdateDirectStatus = async (id: number, status: 'Accepted' | 'Declined' | 'Completed') => {
        setUpdatingDirectId(id);
        try {
            const res = await api.patch<{ message: string }>(`/api/v1/direct-requests/${id}/status`, { status });
            setSuccessBanner(res.message || `Direct blood request marked as ${status}.`);
            onRefresh();
        } catch (err: any) {
            alert(err.message || 'Failed to update direct request status.');
        } finally {
            setUpdatingDirectId(null);
        }
    };

    const formatWhatsAppLink = (number?: string | null, patientName?: string, bloodGroup?: string) => {
        if (!number) return '#';
        const clean = number.replace(/[^0-9]/g, '');
        const intl = clean.startsWith('0') ? '92' + clean.substring(1) : clean;
        const msg = encodeURIComponent(`Assalam-o-Alaikum, I am a verified ${bloodGroup || ''} donor on BloodConnect responding to the blood request for patient ${patientName || ''}.`);
        return `https://wa.me/${intl}?text=${msg}`;
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const unreadAlertsCount = alerts.filter(a => !a.is_read).length;
    const pendingDirectCount = directRequests.filter(r => r.status === 'Pending').length;

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {successBanner && (
                    <div className="alert alert-success alert-dismissible fade show d-flex align-items-center py-3 mb-4 rounded-3 shadow-sm" role="alert">
                        <i className="bi bi-check-circle-fill fs-4 me-3 text-success"></i>
                        <div className="flex-grow-1">
                            <h6 className="fw-bold mb-0">Success!</h6>
                            <span className="small">{successBanner}</span>
                        </div>
                        <button type="button" className="btn-close" onClick={() => setSuccessBanner(null)}></button>
                    </div>
                )}

                <div className="row g-4">
                    {/* Left Column: Navy Sidebar Card matching Screenshot 11 */}
                    <div className="col-lg-3 col-md-4">
                        <div
                            className="card border-0 shadow-sm p-4 text-center text-white"
                            style={{
                                backgroundColor: '#1D3557',
                                borderRadius: '16px',
                            }}
                        >
                            {/* Avatar */}
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold mx-auto mb-3 shadow"
                                style={{
                                    width: '72px',
                                    height: '72px',
                                    backgroundColor: '#dc3545',
                                    fontSize: '1.6rem',
                                    border: '3px solid rgba(255, 255, 255, 0.2)',
                                }}
                            >
                                {getInitials(donor.name)}
                            </div>

                            {/* Name & Email */}
                            <h5 className="fw-bold mb-1 text-white">{donor.name || 'User'}</h5>
                            <p className="small mb-3" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                {donor.email || ''}
                            </p>

                            {/* Role and Blood Group Pills */}
                            <div className="d-flex justify-content-center gap-2 mb-4">
                                <span
                                    className="badge rounded-pill px-3 py-1 fw-semibold"
                                    style={{ backgroundColor: '#198754', fontSize: '0.8rem' }}
                                >
                                    Donor
                                </span>
                                <span
                                    className="badge rounded-pill px-3 py-1 fw-bold"
                                    style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.8rem' }}
                                >
                                    {donor.blood_group}
                                </span>
                            </div>

                            {/* Navigation Menu */}
                            <div className="d-flex flex-column gap-2 text-start">
                                <Link
                                    to="/dashboard"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none fw-semibold"
                                    style={{ backgroundColor: '#dc3545' }}
                                >
                                    <i className="bi bi-grid-fill"></i> Overview
                                </Link>

                                <a
                                    href="#direct-requests-section"
                                    className="d-flex align-items-center justify-content-between px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <span className="d-flex align-items-center gap-2">
                                        <i className="bi bi-droplet-half"></i> Direct Requests
                                    </span>
                                    {pendingDirectCount > 0 && (
                                        <span className="badge rounded-pill bg-danger" style={{ fontSize: '0.75rem' }}>
                                            {pendingDirectCount}
                                        </span>
                                    )}
                                </a>

                                <Link
                                    to="/donors"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-search"></i> Find Donors
                                </Link>

                                <a
                                    href="#alerts-section"
                                    className="d-flex align-items-center justify-content-between px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <span className="d-flex align-items-center gap-2">
                                        <i className="bi bi-bell"></i> Alerts
                                    </span>
                                    {unreadAlertsCount > 0 && (
                                        <span className="badge rounded-pill bg-danger" style={{ fontSize: '0.75rem' }}>
                                            {unreadAlertsCount}
                                        </span>
                                    )}
                                </a>

                                <Link
                                    to="/donations/history"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-clock-history"></i> Donation History
                                </Link>

                                <Link
                                    to="/profile"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-gear"></i> Settings
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white border-0 text-start w-100"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', cursor: 'pointer' }}
                                >
                                    <i className="bi bi-box-arrow-right"></i> Logout
                                </button>
                            </div>

                            {/* Clinical Rest Badge in Sidebar */}
                            <div className="mt-4 pt-3 border-top" style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}>
                                <div className="small fw-semibold mb-1" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                                    Clinical Eligibility
                                </div>
                                {donor.is_eligible ? (
                                    <span className="badge bg-success rounded-pill px-3 py-1 small">
                                        <i className="bi bi-check-circle me-1"></i> Medically Cleared
                                    </span>
                                ) : (
                                    <span className="badge bg-warning text-dark rounded-pill px-3 py-1 small">
                                        Resting ({donor.days_until_eligible}d left)
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: KPIs & Content matching Screenshot 11 */}
                    <div className="col-lg-9 col-md-8">
                        {/* 4 Top Metric Cards */}
                        <div className="row g-3 mb-4">
                            <div className="col-sm-6 col-lg-3">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #0d6efd' }}>
                                    <i className="bi bi-envelope-paper-heart-fill text-primary fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {directRequests.length}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Direct Requests</span>
                                </div>
                            </div>
                            <div className="col-sm-6 col-lg-3">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #dc3545' }}>
                                    <i className="bi bi-droplet-fill text-danger fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {stats.matching_requests_qty ?? matchingRequests.length}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Live Alerts</span>
                                </div>
                            </div>
                            <div className="col-sm-6 col-lg-3">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #198754' }}>
                                    <i className="bi bi-heart-pulse-fill text-success fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {stats.total_donations ?? 0}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">My Donations</span>
                                </div>
                            </div>
                            <div className="col-sm-6 col-lg-3">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #f59e0b' }}>
                                    <i className="bi bi-bell-fill text-warning fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {unreadAlertsCount}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Unread Alerts</span>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 1: Direct Blood Requests from Recipients (Dedicated & Isolated from Emergency) */}
                        <div id="direct-requests-section" className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff', borderLeft: '4.5px solid #0d6efd' }}>
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                                <div>
                                    <div className="d-flex align-items-center gap-2">
                                        <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                            Direct Blood Requests from Recipients
                                        </h5>
                                        <span className="badge bg-primary rounded-pill small" style={{ fontSize: '0.72rem' }}>
                                            Direct 1-on-1 Requests
                                        </span>
                                    </div>
                                    <div className="small text-muted">
                                        Personal blood requests sent directly to you by registered recipients needing {donor.blood_group} blood.
                                    </div>
                                </div>
                                {pendingDirectCount > 0 && (
                                    <span className="badge bg-danger rounded-pill px-3 py-2 fw-semibold align-self-start align-self-sm-auto">
                                        {pendingDirectCount} Pending Response
                                    </span>
                                )}
                            </div>

                            {directRequests.length === 0 ? (
                                <div className="py-4 text-center">
                                    <i className="bi bi-inbox text-muted fs-1 mb-2 d-block"></i>
                                    <p className="text-muted small mb-0">No direct personal blood requests received yet.</p>
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-3">
                                    {directRequests.map((req) => (
                                        <div
                                            key={req.id}
                                            className="p-3 rounded-3"
                                            style={{
                                                backgroundColor: req.status === 'Pending' ? '#eff6ff' : '#f8fafc',
                                                border: req.status === 'Pending' ? '1.5px solid #bfdbfe' : '1px solid #e2e8f0',
                                            }}
                                        >
                                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                                <div>
                                                    <div className="d-flex align-items-center gap-2 mb-1">
                                                        <span className="badge rounded-pill fw-bold" style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.82rem' }}>
                                                            {req.blood_group}
                                                        </span>
                                                        <h6 className="fw-bold mb-0 text-dark">
                                                            Patient: {req.patient_name} ({req.units} Unit{req.units > 1 ? 's' : ''})
                                                        </h6>
                                                        <span
                                                            className={`badge rounded-pill px-2 py-0 fw-semibold ${
                                                                req.status === 'Completed'
                                                                    ? 'bg-success text-white'
                                                                    : req.status === 'Accepted'
                                                                    ? 'bg-info text-dark'
                                                                    : req.status === 'Pending'
                                                                    ? 'bg-warning text-dark'
                                                                    : req.status === 'Declined'
                                                                    ? 'bg-secondary text-white'
                                                                    : 'bg-light text-muted'
                                                            }`}
                                                            style={{ fontSize: '0.75rem' }}
                                                        >
                                                            {req.status === 'Accepted' ? 'Accepted (In Contact)' : req.status}
                                                        </span>
                                                    </div>

                                                    <div className="small text-muted mb-1">
                                                        <i className="bi bi-hospital text-danger me-1"></i>
                                                        <strong>Hospital:</strong> {req.hospital_location}
                                                    </div>

                                                    <div className="small text-muted">
                                                        <i className="bi bi-person-fill text-primary me-1"></i>
                                                        <strong>Requested by:</strong> {req.recipient?.name || `Recipient #${req.recipient_id}`} • {req.contact_phone}
                                                        {req.message && (
                                                            <div className="mt-1 fst-italic text-dark">
                                                                "{req.message}"
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="d-flex align-items-center gap-2 flex-wrap flex-shrink-0">
                                                    {/* Contact actions */}
                                                    <a
                                                        href={`tel:${req.contact_phone}`}
                                                        className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1"
                                                        title="Call Recipient"
                                                    >
                                                        <i className="bi bi-telephone-fill me-1 text-primary"></i> Call
                                                    </a>
                                                    <a
                                                        href={formatWhatsAppLink(req.contact_phone, req.patient_name, req.blood_group)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn btn-sm btn-success rounded-pill px-3 py-1 fw-semibold d-flex align-items-center gap-1 shadow-sm"
                                                        style={{ backgroundColor: '#25D366', borderColor: '#25D366' }}
                                                    >
                                                        <i className="bi bi-whatsapp"></i> WhatsApp
                                                    </a>

                                                    {/* Status Transition Actions */}
                                                    {req.status === 'Pending' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-primary rounded-pill px-3 py-1 fw-semibold"
                                                                onClick={() => handleUpdateDirectStatus(req.id, 'Accepted')}
                                                                disabled={updatingDirectId === req.id}
                                                            >
                                                                {updatingDirectId === req.id ? '...' : 'Accept Request'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger rounded-pill px-2 py-1"
                                                                onClick={() => handleUpdateDirectStatus(req.id, 'Declined')}
                                                                disabled={updatingDirectId === req.id}
                                                            >
                                                                Decline
                                                            </button>
                                                        </>
                                                    )}

                                                    {req.status === 'Accepted' && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-success rounded-pill px-3 py-1 fw-semibold shadow-sm"
                                                            onClick={() => handleUpdateDirectStatus(req.id, 'Completed')}
                                                            disabled={updatingDirectId === req.id}
                                                        >
                                                            <i className="bi bi-check2-circle me-1"></i> Mark Donated
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* SECTION 2: Blood Request Emergency Alerts Section matching Screenshot 11 */}
                        <div id="alerts-section" className="mb-4">
                            <div className="d-flex align-items-center gap-2 mb-3">
                                <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                    Emergency Broadcast Alerts
                                </h5>
                                <span className="badge bg-danger rounded-pill small" style={{ fontSize: '0.72rem' }}>
                                    Broadcast Alerts
                                </span>
                            </div>

                            {alerts.length === 0 && matchingRequests.length === 0 ? (
                                <div className="card border-0 shadow-sm p-4 text-center" style={{ borderRadius: '16px', background: '#ffffff' }}>
                                    <p className="text-muted mb-0">No active emergency alerts at this time.</p>
                                </div>
                            ) : (
                                (matchingRequests.length > 0 ? matchingRequests : []).slice(0, 3).map((req) => (
                                    <div
                                        key={req.id}
                                        className="card border-0 shadow-sm p-4 mb-3"
                                        style={{
                                            borderRadius: '16px',
                                            background: '#ffffff',
                                            borderLeft: '5px solid #f59e0b',
                                        }}
                                    >
                                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                            <div>
                                                <h6 className="fw-bold mb-1" style={{ color: '#1D3557', fontSize: '1.05rem' }}>
                                                    {req.blood_group} Blood Needed — {req.hospital_location || 'Emergency Center'}
                                                </h6>
                                                <div className="small text-muted mb-0" style={{ fontSize: '0.85rem' }}>
                                                    <strong>Patient:</strong> {req.patient_name} • <strong>Units:</strong> {req.units} •{' '}
                                                    <strong>Urgency:</strong>{' '}
                                                    <span className={req.urgency_level === 'Critical' ? 'text-danger fw-bold' : 'text-warning fw-bold'}>
                                                        {req.urgency_level}
                                                    </span>{' '}
                                                    • <strong>Contact:</strong> {req.user?.name} ({req.user?.phone})
                                                </div>
                                            </div>

                                            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                                <a
                                                    href={formatWhatsAppLink(req.user?.phone, req.patient_name, req.blood_group)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-sm btn-success rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1 shadow-sm"
                                                    style={{ backgroundColor: '#25D366', borderColor: '#25D366' }}
                                                >
                                                    <i className="bi bi-whatsapp"></i> WhatsApp
                                                </a>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-1 shadow-sm"
                                                    style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                                    onClick={() => setSelectedRequestForDonation(req)}
                                                >
                                                    <i className="bi bi-heart-fill"></i> I Donated
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* SECTION 3: Active Patient Emergency Requests Table matching Screenshot 11 */}
                        <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                    Active Patient Requests (Broadcasts)
                                </h5>
                                <Link to="/donors" className="small text-danger fw-semibold text-decoration-none">
                                    View All →
                                </Link>
                            </div>

                            {matchingRequests.length === 0 ? (
                                <p className="text-muted small mb-0 py-3 text-center">No active requests matching your blood group right now.</p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table align-middle mb-0 table-hover">
                                        <thead>
                                            <tr className="text-muted small" style={{ borderBottom: '2px solid #edf2f7', fontSize: '0.78rem' }}>
                                                <th className="fw-bold py-2">PATIENT</th>
                                                <th className="fw-bold py-2 text-center">BLOOD</th>
                                                <th className="fw-bold py-2 text-center">UNITS</th>
                                                <th className="fw-bold py-2">HOSPITAL</th>
                                                <th className="fw-bold py-2 text-center">URGENCY</th>
                                                <th className="fw-bold py-2 text-center">ACTION</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {matchingRequests.map((req) => (
                                                <tr key={req.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td className="fw-bold" style={{ color: '#1D3557', fontSize: '0.88rem' }}>
                                                        {req.patient_name}
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className="badge rounded-pill fw-bold px-3 py-1"
                                                            style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.8rem' }}
                                                        >
                                                            {req.blood_group}
                                                        </span>
                                                    </td>
                                                    <td className="text-center fw-bold text-dark" style={{ fontSize: '0.88rem' }}>
                                                        {req.units}
                                                    </td>
                                                    <td className="small text-muted text-truncate" style={{ maxWidth: '180px', fontSize: '0.82rem' }}>
                                                        {req.hospital_location}
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className={`badge rounded-pill px-3 py-1 text-white fw-semibold ${
                                                                req.urgency_level === 'Critical' ? 'bg-danger' : req.urgency_level === 'High' ? 'bg-warning text-dark' : 'bg-info'
                                                            }`}
                                                            style={{ fontSize: '0.75rem' }}
                                                        >
                                                            {req.urgency_level}
                                                        </span>
                                                    </td>
                                                    <td className="text-center">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 fw-semibold"
                                                            style={{ fontSize: '0.78rem' }}
                                                            onClick={() => setSelectedRequestForDonation(req)}
                                                        >
                                                            Donate
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Confirm Donation Modal */}
            {selectedRequestForDonation && (
                <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold" style={{ color: '#1D3557' }}>
                                    <i className="bi bi-heart-pulse-fill text-danger me-2"></i>
                                    Record Blood Donation
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSelectedRequestForDonation(null)}
                                ></button>
                            </div>

                            <form onSubmit={handleConfirmDonationSubmit}>
                                <div className="modal-body py-4">
                                    {donationError && (
                                        <div className="alert alert-danger py-2 small mb-3">
                                            {donationError}
                                        </div>
                                    )}

                                    <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="small text-muted">Patient Name:</span>
                                            <strong className="text-dark">{selectedRequestForDonation.patient_name}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="small text-muted">Blood Group:</span>
                                            <span className="badge rounded-pill fw-bold px-2 py-0" style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.8rem' }}>
                                                {selectedRequestForDonation.blood_group}
                                            </span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="small text-muted">Hospital:</span>
                                            <span className="small text-dark text-truncate" style={{ maxWidth: '240px' }}>
                                                {selectedRequestForDonation.hospital_location}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Units Donated</label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={5}
                                            className="form-control rounded-3"
                                            value={unitsDonated}
                                            onChange={(e) => setUnitsDonated(parseInt(e.target.value) || 1)}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Optional Notes</label>
                                        <textarea
                                            className="form-control rounded-3"
                                            rows={2}
                                            placeholder="e.g. Donated directly for patient at hospital ward..."
                                            value={donationNotes}
                                            onChange={(e) => setDonationNotes(e.target.value)}
                                        ></textarea>
                                    </div>

                                    <div className="form-check p-3 rounded-3 border mb-3" style={{ backgroundColor: '#fff8f0' }}>
                                        <input
                                            type="checkbox"
                                            className="form-check-input ms-0 me-2"
                                            id="declareTruthful"
                                            checked={agreedTruthful}
                                            onChange={(e) => setAgreedTruthful(e.target.checked)}
                                            required
                                        />
                                        <label className="form-check-label small fw-bold text-dark" htmlFor="declareTruthful">
                                            I declare that I have physically donated blood for this patient.
                                        </label>
                                        <div className="small text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                            Confirming this marks the emergency request as Fulfilled and sets your 90-day clinical rest cooldown.
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer border-0 pt-0">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary rounded-pill px-4"
                                        onClick={() => setSelectedRequestForDonation(null)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-danger rounded-pill px-4"
                                        style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                        disabled={!agreedTruthful || submittingDonation}
                                    >
                                        {submittingDonation ? 'Recording...' : 'Confirm & Record Donation'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
