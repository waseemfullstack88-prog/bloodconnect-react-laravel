import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { BloodGroup, BloodRequest, RequestStatus } from '../../types';

export const AdminRequestsPage: React.FC = () => {
    const [requests, setRequests] = useState<BloodRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const [searchParams] = useSearchParams();
    const [selectedStatus, setSelectedStatus] = useState<string>(searchParams.get('status') || 'all');
    const [selectedGroup, setSelectedGroup] = useState<string>('all');
    const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
    const [filterTrigger, setFilterTrigger] = useState(0);

    const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

    const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const statuses: RequestStatus[] = ['Pending', 'Approved', 'Fulfilled', 'Cancelled', 'Rejected'];

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedStatus !== 'all') params.append('status', selectedStatus);
            if (selectedGroup !== 'all') params.append('blood_group', selectedGroup);
            if (selectedUrgency !== 'all') params.append('urgency', selectedUrgency);

            const res = await api.get<{ requests: { data: BloodRequest[] } }>(
                `/api/v1/admin/requests?${params.toString()}`
            );
            setRequests(res.requests.data);
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to load requests.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [filterTrigger]);

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        setFilterTrigger((prev) => prev + 1);
    };

    const handleStatusChange = async (requestId: number, newStatus: RequestStatus) => {
        try {
            const res = await api.patch(`/api/v1/admin/requests/${requestId}/status`, { status: newStatus });
            setAlertMessage({ type: 'success', text: res.message || 'Status updated successfully.' });
            fetchRequests();
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to update status.' });
        }
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '—';
        const d = new Date(dateString);
        if (isNaN(d.getTime())) return dateString;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-clipboard2-pulse-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Manage Blood Requests</h2>
                        </div>
                        <p className="text-muted small mb-0">
                            View and manage all blood requests in the system
                        </p>
                    </div>
                    <Link
                        to="/admin/overview"
                        className="btn btn-outline-secondary rounded-pill px-4 fw-semibold text-decoration-none shadow-sm"
                        style={{ borderColor: '#ced4da', color: '#495057', backgroundColor: '#ffffff' }}
                    >
                        ← Back
                    </Link>
                </div>

                {alertMessage && (
                    <div className={`alert alert-${alertMessage.type} alert-dismissible fade show py-2 mb-4 rounded-3`} role="alert">
                        <span className="small">{alertMessage.text}</span>
                        <button type="button" className="btn-close" onClick={() => setAlertMessage(null)}></button>
                    </div>
                )}

                {/* Filter Card */}
                <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    <form onSubmit={handleFilter} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-dark mb-1">Status</label>
                            <select
                                className="form-select rounded-3 py-2"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                            >
                                <option value="all">All Statuses</option>
                                {statuses.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-dark mb-1">Blood Group</label>
                            <select
                                className="form-select rounded-3 py-2"
                                value={selectedGroup}
                                onChange={(e) => setSelectedGroup(e.target.value)}
                            >
                                <option value="all">All Groups</option>
                                {bloodGroups.map((g) => (
                                    <option key={g} value={g}>{g}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-dark mb-1">Urgency</label>
                            <select
                                className="form-select rounded-3 py-2"
                                value={selectedUrgency}
                                onChange={(e) => setSelectedUrgency(e.target.value)}
                            >
                                <option value="all">All Levels</option>
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Normal">Normal</option>
                            </select>
                        </div>

                        <div className="col-auto">
                            <button
                                type="submit"
                                className="btn btn-danger rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2 shadow-sm"
                                style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                            >
                                <i className="bi bi-funnel-fill"></i> Filter
                            </button>
                        </div>
                    </form>
                </div>

                {/* Blood Requests Table Card */}
                <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-danger" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted mb-0">No blood requests found matching your filter criteria.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0 table-hover">
                                <thead>
                                    <tr className="text-muted small" style={{ borderBottom: '2px solid #edf2f7', fontSize: '0.78rem', letterSpacing: '0.5px' }}>
                                        <th className="fw-bold py-3" style={{ width: '40px' }}>#</th>
                                        <th className="fw-bold py-3">PATIENT</th>
                                        <th className="fw-bold py-3 text-center">BLOOD</th>
                                        <th className="fw-bold py-3 text-center">UNITS</th>
                                        <th className="fw-bold py-3">HOSPITAL</th>
                                        <th className="fw-bold py-3 text-center">URGENCY</th>
                                        <th className="fw-bold py-3">REQUESTED BY</th>
                                        <th className="fw-bold py-3">DATE</th>
                                        <th className="fw-bold py-3 text-center">STATUS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((item, index) => {
                                        return (
                                            <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td className="text-muted small fw-semibold">{index + 1}</td>
                                                <td>
                                                    <div>
                                                        <div className="fw-bold" style={{ color: '#1D3557', fontSize: '0.9rem' }}>
                                                            {item.patient_name}
                                                        </div>
                                                        <div className="text-muted small" style={{ fontSize: '0.78rem' }}>
                                                            {item.patient_cnic || (item.user as any)?.cnic || 'CNIC: N/A'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill fw-bold px-3 py-1"
                                                        style={{
                                                            backgroundColor: '#fee2e2',
                                                            color: '#dc2626',
                                                            fontSize: '0.82rem',
                                                        }}
                                                    >
                                                        {item.blood_group}
                                                    </span>
                                                </td>
                                                <td className="text-center fw-bold text-dark" style={{ fontSize: '0.9rem' }}>
                                                    {item.units}
                                                </td>
                                                <td className="small" style={{ color: '#495057', fontSize: '0.85rem' }}>
                                                    {item.hospital_location}
                                                </td>
                                                <td className="text-center">
                                                    {item.urgency_level === 'Critical' ? (
                                                        <span className="badge rounded-pill px-3 py-1 text-white fw-semibold" style={{ backgroundColor: '#dc3545', fontSize: '0.78rem' }}>
                                                            Critical
                                                        </span>
                                                    ) : item.urgency_level === 'High' ? (
                                                        <span className="badge rounded-pill px-3 py-1 text-white fw-semibold" style={{ backgroundColor: '#f59e0b', fontSize: '0.78rem' }}>
                                                            High
                                                        </span>
                                                    ) : (
                                                        <span className="badge rounded-pill px-3 py-1 text-white fw-semibold" style={{ backgroundColor: '#0ea5e9', fontSize: '0.78rem' }}>
                                                            Normal
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="small fw-semibold" style={{ color: '#1D3557', fontSize: '0.85rem' }}>
                                                    {item.user_id ? (
                                                        <Link
                                                            to={`/admin/users?view=${item.user_id}`}
                                                            className="text-decoration-none fw-bold"
                                                            style={{ color: '#1D3557' }}
                                                            title="View Requester Profile"
                                                        >
                                                            {item.user?.name || 'Requester'} <i className="bi bi-box-arrow-up-right small ms-1" style={{ fontSize: '0.72rem' }}></i>
                                                        </Link>
                                                    ) : (
                                                        item.user?.name || 'Requester'
                                                    )}
                                                </td>
                                                <td className="text-muted small" style={{ fontSize: '0.82rem' }}>
                                                    {formatDate(item.created_at)}
                                                </td>
                                                <td className="text-center">
                                                    <select
                                                        className="form-select form-select-sm rounded-pill fw-semibold border shadow-none"
                                                        style={{
                                                            fontSize: '0.8rem',
                                                            padding: '0.25rem 0.75rem',
                                                            backgroundColor: '#f8fafc',
                                                            minWidth: '105px',
                                                        }}
                                                        value={item.status}
                                                        onChange={(e) => handleStatusChange(item.id, e.target.value as RequestStatus)}
                                                    >
                                                        <option value="Pending">Pending</option>
                                                        <option value="Approved">Approved</option>
                                                        <option value="Fulfilled">Fulfilled</option>
                                                        <option value="Cancelled">Cancelled</option>
                                                        <option value="Rejected">Rejected</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
