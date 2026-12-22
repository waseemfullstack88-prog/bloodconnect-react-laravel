import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { BloodGroup, Donation } from '../../types';

export const AdminDonationsPage: React.FC = () => {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState<string>('all');
    const [filterTrigger, setFilterTrigger] = useState(0);

    const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const fetchDonations = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedGroup !== 'all') params.append('blood_group', selectedGroup);

            const res = await api.get<{ donations: { data: Donation[] } }>(
                `/api/v1/admin/donations?${params.toString()}`
            );
            setDonations(res.donations.data);
        } catch (err) {
            console.error('Failed to load donations:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonations();
    }, [filterTrigger]);

    const reviewDonation = async (id: number, status: 'Completed' | 'Rejected') => {
        try {
            await api.patch(`/api/v1/admin/donations/${id}/status`, { status });
            fetchDonations();
        } catch (err: any) {
            alert(err?.message || 'Could not update donation.');
        }
    };

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        setFilterTrigger((prev) => prev + 1);
    };

    const getInitials = (name?: string) => {
        if (!name) return '??';
        const clean = name.trim().replace(/[^a-zA-Z]/g, '');
        return clean.length >= 2 ? clean.substring(0, 2).toUpperCase() : (clean[0] || '?').toUpperCase();
    };

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-heart-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>All Donations</h2>
                        </div>
                        <p className="text-muted small mb-0">
                            Complete donation history across the system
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

                {/* Filter Card */}
                <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    <form onSubmit={handleFilter} className="row g-3 align-items-end">
                        <div className="col-md-4 col-lg-3">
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

                {/* Donations Table Card */}
                <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-danger" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : donations.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted mb-0">No donation records found.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0 table-hover">
                                <thead>
                                    <tr className="text-muted small" style={{ borderBottom: '2px solid #edf2f7', fontSize: '0.78rem', letterSpacing: '0.5px' }}>
                                        <th className="fw-bold py-3" style={{ width: '40px' }}>#</th>
                                        <th className="fw-bold py-3">DONOR</th>
                                        <th className="fw-bold py-3">RECIPIENT</th>
                                        <th className="fw-bold py-3 text-center">BLOOD GROUP</th>
                                        <th className="fw-bold py-3 text-center">UNITS</th>
                                        <th className="fw-bold py-3">DONATION DATE</th>
                                        <th className="fw-bold py-3 text-center">STATUS</th>
<th className="fw-bold py-3 text-center">ACTION</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {donations.map((item, index) => {
                                        const donorName = item.donor?.name || 'Anonymous Donor';
                                        const recipientName = item.recipient?.name || (item.blood_request as any)?.patient_name;
                                        return (
                                            <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td className="text-muted small fw-semibold">{index + 1}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                                                            style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                backgroundColor: '#dc3545',
                                                                fontSize: '0.75rem',
                                                            }}
                                                        >
                                                            {getInitials(donorName)}
                                                        </div>
                                                        {item.user_id ? (
                                                            <Link
                                                                to={`/admin/users?view=${item.user_id}`}
                                                                className="fw-bold text-decoration-none"
                                                                style={{ color: '#1D3557', fontSize: '0.9rem' }}
                                                                title="View Donor Profile"
                                                            >
                                                                {donorName} <i className="bi bi-box-arrow-up-right small ms-1" style={{ fontSize: '0.72rem' }}></i>
                                                            </Link>
                                                        ) : (
                                                            <span className="fw-bold" style={{ color: '#1D3557', fontSize: '0.9rem' }}>
                                                                {donorName}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    {recipientName ? (
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div
                                                                className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                                                                style={{
                                                                    width: '32px',
                                                                    height: '32px',
                                                                    backgroundColor: '#1D3557',
                                                                    fontSize: '0.75rem',
                                                                }}
                                                            >
                                                                {getInitials(recipientName)}
                                                            </div>
                                                            {item.recipient_id ? (
                                                                <Link
                                                                    to={`/admin/users?view=${item.recipient_id}`}
                                                                    className="fw-bold text-decoration-none"
                                                                    style={{ color: '#1D3557', fontSize: '0.9rem' }}
                                                                    title="View Recipient Profile"
                                                                >
                                                                    {recipientName} <i className="bi bi-box-arrow-up-right small ms-1" style={{ fontSize: '0.72rem' }}></i>
                                                                </Link>
                                                            ) : (
                                                                <span className="fw-bold" style={{ color: '#1D3557', fontSize: '0.9rem' }}>
                                                                    {recipientName}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted fst-italic small">To Blood Stock</span>
                                                    )}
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
                                                <td className="text-muted small">
                                                    {item.donation_date ? item.donation_date.split('T')[0] : 'N/A'}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-1 text-white fw-semibold"
                                                        style={{
                                                            backgroundColor: item.status === 'Pending' ? '#f59e0b' : item.status === 'Rejected' ? '#6c757d' : '#198754',
                                                            fontSize: '0.78rem',
                                                        }}
                                                    >
                                                        {item.status || 'Completed'}
                                                    </span>
                                                    {item.source === 'external' && (
                                                        <div className="small text-muted mt-1">Camp: {item.camp_name}<br />{item.location}</div>
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {item.status === 'Pending' ? (
                                                        <div className="d-flex gap-1 justify-content-center">
                                                            <button className="btn btn-success btn-sm rounded-pill" onClick={() => reviewDonation(item.id, 'Completed')}>Verify</button>
                                                            <button className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => reviewDonation(item.id, 'Rejected')}>Reject</button>
                                                        </div>
                                                    ) : <span className="text-muted small">-</span>}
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
