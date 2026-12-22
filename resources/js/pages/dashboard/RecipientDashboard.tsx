import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { BloodRequest, DirectBloodRequest } from '../../types';

interface MatchingDonorItem {
    id: number;
    name: string;
    blood_group: string;
    city: string;
    phone: string;
    whatsapp_number: string;
    is_eligible: boolean;
    days_until_eligible: number;
}

interface RecipientDashboardProps {
    initialData: any;
    onRefresh: () => void;
}

export const RecipientDashboard: React.FC<RecipientDashboardProps> = ({ initialData, onRefresh }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const recipient = initialData?.recipient || {};
    const stats = initialData?.stats || {};
    const myRequests: BloodRequest[] = initialData?.my_requests || [];
    const directRequests: DirectBloodRequest[] = initialData?.direct_requests || [];
    const matchingDonors: MatchingDonorItem[] = initialData?.matching_donors || [];

    const hasActiveEmergencyRequest = myRequests.some((r) => r.status === 'Pending' || r.status === 'Approved');
    const [cancellingEmergencyId, setCancellingEmergencyId] = useState<number | null>(null);
    const [cancellingDirectId, setCancellingDirectId] = useState<number | null>(null);

    // Direct Request Modal State
    const [isDirectModalOpen, setIsDirectModalOpen] = useState(false);
    const [selectedDonorForRequest, setSelectedDonorForRequest] = useState<MatchingDonorItem | null>(null);
    const [patientName, setPatientName] = useState(recipient.name || '');
    const [unitsNeeded, setUnitsNeeded] = useState(1);
    const [hospitalLocation, setHospitalLocation] = useState('');
    const [contactPhone, setContactPhone] = useState(recipient.phone || '');
    const [notes, setNotes] = useState('');

    const [submittingDirect, setSubmittingDirect] = useState(false);
    const [directError, setDirectError] = useState<string | null>(null);
    const [successBanner, setSuccessBanner] = useState<string | null>(null);

    const getInitials = (name?: string) => {
        if (!name) return '??';
        const clean = name.trim().replace(/[^a-zA-Z]/g, '');
        return clean.length >= 2 ? clean.substring(0, 2).toUpperCase() : (clean[0] || '?').toUpperCase();
    };

    const formatWhatsAppLink = (number?: string | null, donorName?: string, bloodGroup?: string) => {
        if (!number) return '#';
        const clean = number.replace(/[^0-9]/g, '');
        const intl = clean.startsWith('0') ? '92' + clean.substring(1) : clean;
        const msg = encodeURIComponent(`Assalam-o-Alaikum ${donorName || 'Donor'}, I am a recipient on BloodConnect with blood group ${bloodGroup || ''}. We urgently need blood donation. Could you please assist us?`);
        return `https://wa.me/${intl}?text=${msg}`;
    };

    const handleOpenDirectModal = (donor?: MatchingDonorItem | null) => {
        setSelectedDonorForRequest(donor || (matchingDonors.length > 0 ? matchingDonors[0] : null));
        setPatientName(recipient.name || '');
        setUnitsNeeded(1);
        setHospitalLocation('');
        setContactPhone(recipient.phone || '');
        setNotes('');
        setDirectError(null);
        setIsDirectModalOpen(true);
    };

    const handleSendDirectRequestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDonorForRequest) {
            setDirectError('Please select a donor to send the request to.');
            return;
        }

        setSubmittingDirect(true);
        setDirectError(null);

        try {
            const res = await api.post<{ message: string; direct_request: DirectBloodRequest }>('/api/v1/direct-requests', {
                donor_id: selectedDonorForRequest.id,
                units: unitsNeeded,
                hospital_location: hospitalLocation,
                patient_name: patientName,
                contact_phone: contactPhone,
                message: notes,
            });

            setIsDirectModalOpen(false);
            setSuccessBanner(res.message || 'Direct blood request sent to donor successfully!');
            onRefresh();
        } catch (err: any) {
            setDirectError(err.message || 'Failed to send direct blood request.');
        } finally {
            setSubmittingDirect(false);
        }
    };

    const handleCancelDirectRequest = async (requestId: number) => {
        if (!window.confirm('Are you sure you want to cancel this direct blood request?')) return;
        setCancellingDirectId(requestId);
        try {
            await api.patch(`/api/v1/direct-requests/${requestId}/status`, { status: 'Cancelled' });
            setSuccessBanner('Direct blood request cancelled successfully.');
            onRefresh();
        } catch (err: any) {
            alert(err.message || 'Failed to cancel direct request.');
        } finally {
            setCancellingDirectId(null);
        }
    };

    const handleCancelEmergencyRequest = async (requestId: number) => {
        if (!window.confirm('Are you sure you want to cancel this emergency blood request?')) return;
        setCancellingEmergencyId(requestId);
        try {
            await api.post(`/api/v1/requests/${requestId}/cancel`);
            setSuccessBanner('Emergency blood request cancelled.');
            onRefresh();
        } catch (err: any) {
            alert(err.message || 'Failed to cancel request.');
        } finally {
            setCancellingEmergencyId(null);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {/* Success Banner */}
                {successBanner && (
                    <div className="alert alert-success alert-dismissible fade show d-flex align-items-center py-3 mb-4 rounded-3 shadow-sm" role="alert">
                        <i className="bi bi-check-circle-fill fs-4 me-3 text-success"></i>
                        <div className="flex-grow-1">
                            <h6 className="fw-bold mb-0">Success</h6>
                            <span className="small">{successBanner}</span>
                        </div>
                        <button type="button" className="btn-close" onClick={() => setSuccessBanner(null)}></button>
                    </div>
                )}

                <div className="row g-4">
                    {/* Left Column: Navy Sidebar Card matching Screenshot */}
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
                                {getInitials(recipient.name)}
                            </div>

                            {/* Name & Email */}
                            <h5 className="fw-bold mb-1 text-white">{recipient.name || 'Recipient'}</h5>
                            <p className="small mb-3" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                {recipient.email || ''}
                            </p>

                            {/* Role and Blood Group Pills */}
                            <div className="d-flex justify-content-center gap-2 mb-4">
                                <span
                                    className="badge rounded-pill px-3 py-1 fw-semibold"
                                    style={{ backgroundColor: '#0d6efd', fontSize: '0.8rem' }}
                                >
                                    Recipient
                                </span>
                                <span
                                    className="badge rounded-pill px-3 py-1 fw-bold"
                                    style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.8rem' }}
                                >
                                    {recipient.blood_group}
                                </span>
                            </div>

                            {/* Quick Action: Request Blood Directly */}
                            <div className="mb-3">
                                <button
                                    type="button"
                                    onClick={() => handleOpenDirectModal(null)}
                                    className="btn btn-danger w-100 fw-bold py-2 rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                                    style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                >
                                    <i className="bi bi-droplet-half"></i> Request Blood
                                </button>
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

                                <Link
                                    to="/donors"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-search"></i> Find Donors
                                </Link>

                                <Link
                                    to="/requests/create"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-broadcast"></i> Emergency Broadcast
                                </Link>

                                <Link
                                    to="/profile"
                                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-white text-decoration-none"
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                >
                                    <i className="bi bi-person-gear"></i> My Profile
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
                        </div>
                    </div>

                    {/* Right Column: KPIs & Content */}
                    <div className="col-lg-9 col-md-8">
                        {/* 3 Top Metric Cards */}
                        <div className="row g-3 mb-4">
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #dc3545' }}>
                                    <i className="bi bi-droplet-half text-danger fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {directRequests.length}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Direct Requests Sent</span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #f59e0b' }}>
                                    <i className="bi bi-hourglass-split text-warning fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {stats.pending_requests ?? 0}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Active Emergency</span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '16px', background: '#ffffff', borderBottom: '3.5px solid #198754' }}>
                                    <i className="bi bi-check-circle-fill text-success fs-2 mb-2 d-block"></i>
                                    <h3 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        {(stats.fulfilled_requests ?? 0) + directRequests.filter(r => r.status === 'Completed').length}
                                    </h3>
                                    <span className="small text-muted fw-bold text-uppercase">Fulfilled / Completed</span>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 1: Matching Donors with Direct "Request Blood" Action */}
                        <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                                <div>
                                    <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                        Matching Donors ({recipient.blood_group})
                                    </h5>
                                    <div className="small text-muted">
                                        Send a direct 1-on-1 blood request or contact verified donors with matching blood group.
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleOpenDirectModal(null)}
                                    className="btn btn-sm btn-danger rounded-pill px-3 py-1 fw-semibold shadow-sm d-flex align-items-center gap-1 flex-shrink-0"
                                    style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                >
                                    <i className="bi bi-send-fill"></i> Request Blood
                                </button>
                            </div>

                            {matchingDonors.length === 0 ? (
                                <div className="py-4 text-center">
                                    <p className="text-muted mb-2">No matching {recipient.blood_group} donors available right now.</p>
                                    <Link to="/requests/create" className="btn btn-sm btn-outline-danger rounded-pill px-3">
                                        Post Platform Emergency Broadcast
                                    </Link>
                                </div>
                            ) : (
                                <div className="row g-3">
                                    {matchingDonors.map((donor) => (
                                        <div key={donor.id} className="col-md-6 col-lg-4">
                                            <div className="p-3 rounded-3 h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                                <div>
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                        <h6 className="fw-bold mb-0 text-dark">{donor.name}</h6>
                                                        <span className="badge rounded-pill fw-bold" style={{ backgroundColor: '#fee2e2', color: '#dc2626', fontSize: '0.78rem' }}>
                                                            {donor.blood_group}
                                                        </span>
                                                    </div>
                                                    <div className="small text-muted mb-2">
                                                        <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                                                        {donor.city}, Pakistan
                                                    </div>
                                                    <div className="mb-3">
                                                        {donor.is_eligible ? (
                                                            <span className="badge bg-success rounded-pill px-2 py-0 small" style={{ fontSize: '0.72rem' }}>
                                                                <i className="bi bi-check-circle me-1"></i> Eligible
                                                            </span>
                                                        ) : (
                                                            <span className="badge bg-warning text-dark rounded-pill px-2 py-0 small" style={{ fontSize: '0.72rem' }}>
                                                                Resting ({donor.days_until_eligible}d)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="d-flex flex-column gap-2 pt-2 border-top" style={{ borderColor: '#e2e8f0' }}>
                                                    {/* Primary Action: Direct Blood Request */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenDirectModal(donor)}
                                                        className="btn btn-sm btn-danger rounded-pill fw-semibold py-1 w-100 d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                                        style={{ backgroundColor: '#dc3545', borderColor: '#dc3545', fontSize: '0.8rem' }}
                                                    >
                                                        <i className="bi bi-droplet-fill"></i> Request Blood
                                                    </button>
                                                    <div className="d-flex gap-2">
                                                        <a
                                                            href={`tel:${donor.phone}`}
                                                            className="btn btn-sm btn-outline-secondary rounded-pill py-1 flex-grow-1 text-center"
                                                            style={{ fontSize: '0.78rem' }}
                                                            title="Call Donor"
                                                        >
                                                            <i className="bi bi-telephone-fill me-1 text-primary"></i> Call
                                                        </a>
                                                        <a
                                                            href={formatWhatsAppLink(donor.whatsapp_number, donor.name, donor.blood_group)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-sm btn-outline-success rounded-pill py-1 px-3"
                                                            style={{ fontSize: '0.78rem' }}
                                                            title="WhatsApp Donor"
                                                        >
                                                            <i className="bi bi-whatsapp text-success"></i>
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* SECTION 2: Direct Blood Requests Table (Separated from Emergency Requests) */}
                        <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff', borderLeft: '4.5px solid #0d6efd' }}>
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                                <div>
                                    <div className="d-flex align-items-center gap-2">
                                        <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                            Direct Blood Requests (To Specific Donors)
                                        </h5>
                                        <span className="badge bg-primary rounded-pill small" style={{ fontSize: '0.7rem' }}>
                                            Direct 1-on-1 Flow
                                        </span>
                                    </div>
                                    <div className="small text-muted">
                                        Private blood requests sent specifically to individual donors. The donor sees this request on their portal.
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleOpenDirectModal(null)}
                                    className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold flex-shrink-0"
                                >
                                    <i className="bi bi-plus-circle me-1"></i> Send Request
                                </button>
                            </div>

                            {directRequests.length === 0 ? (
                                <div className="py-4 text-center">
                                    <p className="text-muted small mb-2">You have not sent any direct blood requests to individual donors yet.</p>
                                    <button
                                        type="button"
                                        onClick={() => handleOpenDirectModal(null)}
                                        className="btn btn-sm btn-primary rounded-pill px-3"
                                    >
                                        Request Blood from a Donor
                                    </button>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table align-middle mb-0 table-hover">
                                        <thead>
                                            <tr className="text-muted small" style={{ borderBottom: '2px solid #edf2f7', fontSize: '0.78rem' }}>
                                                <th className="fw-bold py-2">TARGET DONOR</th>
                                                <th className="fw-bold py-2">PATIENT</th>
                                                <th className="fw-bold py-2 text-center">UNITS</th>
                                                <th className="fw-bold py-2">HOSPITAL</th>
                                                <th className="fw-bold py-2 text-center">STATUS</th>
                                                <th className="fw-bold py-2 text-center">ACTION</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {directRequests.map((req) => (
                                                <tr key={req.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td className="fw-bold" style={{ color: '#1D3557', fontSize: '0.88rem' }}>
                                                        {req.donor?.name || `Donor #${req.donor_id}`}
                                                        <div className="small text-muted fw-normal">
                                                            <i className="bi bi-geo-alt me-1"></i>{req.donor?.city || 'Pakistan'} • {req.donor?.phone || ''}
                                                        </div>
                                                    </td>
                                                    <td className="fw-semibold text-dark" style={{ fontSize: '0.88rem' }}>
                                                        {req.patient_name}
                                                    </td>
                                                    <td className="text-center fw-bold text-dark" style={{ fontSize: '0.88rem' }}>
                                                        {req.units}
                                                    </td>
                                                    <td className="small text-muted text-truncate" style={{ maxWidth: '170px', fontSize: '0.82rem' }}>
                                                        {req.hospital_location}
                                                    </td>
                                                    <td className="text-center">
                                                        <span
                                                            className={`badge rounded-pill px-3 py-1 fw-semibold ${
                                                                req.status === 'Completed'
                                                                    ? 'bg-success text-white'
                                                                    : req.status === 'Accepted'
                                                                    ? 'bg-info text-dark'
                                                                    : req.status === 'Pending'
                                                                    ? 'bg-warning text-dark'
                                                                    : req.status === 'Declined'
                                                                    ? 'bg-secondary text-white'
                                                                    : 'bg-light text-muted border'
                                                            }`}
                                                            style={{ fontSize: '0.75rem' }}
                                                        >
                                                            {req.status === 'Accepted' ? 'Accepted by Donor' : req.status}
                                                        </span>
                                                    </td>
                                                    <td className="text-center">
                                                        {req.status === 'Pending' ? (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger rounded-pill px-2 py-0"
                                                                style={{ fontSize: '0.75rem' }}
                                                                onClick={() => handleCancelDirectRequest(req.id)}
                                                                disabled={cancellingDirectId === req.id}
                                                            >
                                                                {cancellingDirectId === req.id ? '...' : 'Cancel'}
                                                            </button>
                                                        ) : (
                                                            <span className="small text-muted">—</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* SECTION 3: Recipient's Emergency Blood Requests Table (Public Platform Broadcast) */}
                        <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff', borderLeft: '4.5px solid #dc3545' }}>
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                                <div>
                                    <div className="d-flex align-items-center gap-2">
                                        <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                                            Emergency Blood Requests (Platform Broadcast)
                                        </h5>
                                        <span className="badge bg-danger rounded-pill small" style={{ fontSize: '0.7rem' }}>
                                            System Broadcast
                                        </span>
                                    </div>
                                    <div className="small text-muted">
                                        Public emergency broadcasts sent automatically to all matching donors across the platform.
                                    </div>
                                </div>
                                {hasActiveEmergencyRequest ? (
                                    <span className="small text-muted fst-italic">
                                        Active request in progress. Cancel it to broadcast a new one.
                                    </span>
                                ) : (
                                    <Link
                                        to="/requests/create"
                                        className="btn btn-sm btn-danger rounded-pill px-3 py-1 fw-semibold shadow-sm flex-shrink-0"
                                        style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                    >
                                        <i className="bi bi-broadcast me-1"></i> Post Emergency Broadcast
                                    </Link>
                                )}
                            </div>

                            {myRequests.length === 0 ? (
                                <div className="py-4 text-center">
                                    <p className="text-muted mb-2">You haven't posted any emergency broadcasts yet.</p>
                                    <Link to="/requests/create" className="btn btn-sm btn-outline-danger rounded-pill px-3">
                                        Post Emergency Blood Request
                                    </Link>
                                </div>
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
                                                <th className="fw-bold py-2 text-center">STATUS</th>
                                                <th className="fw-bold py-2 text-center">ACTION</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myRequests.map((req) => (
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
                                                        <span
                                                            className={`badge rounded-pill px-3 py-1 fw-semibold ${
                                                                req.status === 'Fulfilled' ? 'bg-success text-white' : req.status === 'Pending' ? 'bg-warning text-dark' : 'bg-secondary text-white'
                                                            }`}
                                                            style={{ fontSize: '0.75rem' }}
                                                        >
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td className="text-center">
                                                        {req.status === 'Pending' && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger rounded-pill px-2 py-0"
                                                                style={{ fontSize: '0.75rem' }}
                                                                onClick={() => handleCancelEmergencyRequest(req.id)}
                                                                disabled={cancellingEmergencyId === req.id}
                                                            >
                                                                {cancellingEmergencyId === req.id ? '...' : 'Cancel'}
                                                            </button>
                                                        )}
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

            {/* Direct Blood Request Modal */}
            {isDirectModalOpen && (
                <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <div className="modal-header border-0 pb-0">
                                <div>
                                    <h5 className="modal-title fw-bold" style={{ color: '#1D3557' }}>
                                        <i className="bi bi-droplet-half text-danger me-2"></i>
                                        Send Direct Blood Request
                                    </h5>
                                    <span className="small text-muted">
                                        This direct request will be delivered to the donor's dashboard and email.
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setIsDirectModalOpen(false)}
                                ></button>
                            </div>

                            <form onSubmit={handleSendDirectRequestSubmit}>
                                <div className="modal-body py-3">
                                    {directError && (
                                        <div className="alert alert-danger py-2 small mb-3">
                                            {directError}
                                        </div>
                                    )}

                                    {/* Target Donor Selection */}
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Target Donor ({recipient.blood_group})</label>
                                        <select
                                            className="form-select rounded-3"
                                            value={selectedDonorForRequest?.id || ''}
                                            onChange={(e) => {
                                                const donorId = parseInt(e.target.value);
                                                const found = matchingDonors.find((d) => d.id === donorId);
                                                setSelectedDonorForRequest(found || null);
                                            }}
                                            required
                                        >
                                            <option value="" disabled>-- Select a Matching Donor --</option>
                                            {matchingDonors.map((d) => (
                                                <option key={d.id} value={d.id}>
                                                    {d.name} ({d.blood_group}) — {d.city} {d.is_eligible ? '✅ Eligible' : '⏳ Resting'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Patient Name */}
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Patient Name</label>
                                        <input
                                            type="text"
                                            className="form-control rounded-3"
                                            placeholder="Enter patient name..."
                                            value={patientName}
                                            onChange={(e) => setPatientName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Units & Blood Group */}
                                    <div className="row g-2 mb-3">
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Blood Group</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3 bg-light fw-bold text-danger"
                                                value={recipient.blood_group || ''}
                                                disabled
                                            />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Units Needed</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={5}
                                                className="form-control rounded-3"
                                                value={unitsNeeded}
                                                onChange={(e) => setUnitsNeeded(parseInt(e.target.value) || 1)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Hospital Location */}
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Hospital / Delivery Location</label>
                                        <input
                                            type="text"
                                            className="form-control rounded-3"
                                            placeholder="e.g. Services Hospital Ward 4, Lahore"
                                            value={hospitalLocation}
                                            onChange={(e) => setHospitalLocation(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Contact Phone */}
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Your Contact Phone</label>
                                        <input
                                            type="text"
                                            className="form-control rounded-3"
                                            placeholder="e.g. 03001234567"
                                            value={contactPhone}
                                            onChange={(e) => setContactPhone(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Optional Notes */}
                                    <div className="mb-2">
                                        <label className="form-label small fw-bold text-dark">Additional Notes (Optional)</label>
                                        <textarea
                                            className="form-control rounded-3"
                                            rows={2}
                                            placeholder="e.g. Surgery scheduled for tomorrow 10:00 AM..."
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                        ></textarea>
                                    </div>
                                </div>

                                <div className="modal-footer border-0 pt-0">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary rounded-pill px-4"
                                        onClick={() => setIsDirectModalOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-danger rounded-pill px-4 fw-bold"
                                        style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                        disabled={submittingDirect || !selectedDonorForRequest}
                                    >
                                        {submittingDirect ? 'Sending...' : 'Send Blood Request'}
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
