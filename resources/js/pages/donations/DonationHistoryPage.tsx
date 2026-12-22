import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Donation } from '../../types';

export const DonationHistoryPage: React.FC = () => {
    const { user } = useAuth();
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [formSuccess, setFormSuccess] = useState<string | null>(null);
    const emptyForm = { donation_date: '', camp_name: '', location: '', units: 1, notes: '', agreed_truthful: false };
    const [form, setForm] = useState(emptyForm);

    const loadHistory = () =>
        api.get<{ donations: { data: Donation[] } }>('/api/v1/donations/history')
            .then((res) => setDonations(res.donations.data))
            .catch((err) => console.error('Failed to load donations history:', err))
            .finally(() => setLoading(false));

    useEffect(() => {
        loadHistory();
    }, []);

    const submitExternal = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFormSuccess(null);
        setSubmitting(true);
        try {
            const res = await api.post<{ message: string }>('/api/v1/donations/external', form);
            setFormSuccess(res.message);
            setForm(emptyForm);
            setShowForm(false);
            await loadHistory();
        } catch (err: any) {
            const firstErr = err?.errors ? (Object.values(err.errors)[0] as string[] | undefined) : undefined;
            const first = firstErr ? firstErr[0] : null;
            setFormError(first || err?.message || 'Could not submit donation. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const statusBadge = (status: string) => {
        if (status === 'Pending') return <span className="badge bg-warning text-dark rounded-pill px-3">Pending Verification</span>;
        if (status === 'Rejected') return <span className="badge bg-secondary rounded-pill px-3">Rejected</span>;
        return <span className="badge-status-completed">Completed</span>;
    };

    const verifiedDonations = donations.filter((d) => d.status === 'Completed' || !d.status);
    const totalDonations = verifiedDonations.length;
    const totalUnits = verifiedDonations.reduce((sum, d) => sum + (d.units || 1), 0);
    const livesImpacted = totalUnits * 3;
    const lastDonationDate = verifiedDonations.length > 0 
        ? verifiedDonations[0].donation_date 
        : (user?.last_donation_date || 'None');

    return (
        <div className="container py-5 flex-grow-1">
            {/* Header (Matching Screenshot 7) */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold m-0 d-flex align-items-center">
                        <i className="bi bi-clock-history text-danger me-2"></i> Donation History
                    </h2>
                    <p className="text-muted small m-0">Your complete blood donation records</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    {user?.role === 'admin' && (
                        <Link to="/admin/donations" className="btn btn-danger btn-sm rounded-pill px-3 fw-semibold">
                            <i className="bi bi-heart-pulse-fill me-1"></i> System Donations (All)
                        </Link>
                    )}
                    {user?.role !== 'admin' && (
                        <button type="button" className="btn btn-danger btn-sm rounded-pill px-3 fw-semibold" onClick={() => setShowForm((v) => !v)}>
                            <i className="bi bi-plus-circle me-1"></i> Report Camp / Outside Donation
                        </button>
                    )}
                    <Link to="/dashboard" className="btn-outline-pill">
                        ← Dashboard
                    </Link>
                </div>
            </div>

            {/* Administrator Notice Banner */}
            {user?.role === 'admin' && (
                <div
                    className="alert border-0 rounded-4 p-4 mb-4 shadow-sm d-flex align-items-center justify-content-between flex-wrap gap-3"
                    style={{ background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', borderLeft: '5px solid #2563EB' }}
                >
                    <div className="d-flex align-items-center gap-3">
                        <div className="rounded-circle bg-primary bg-opacity-10 p-3 text-primary flex-shrink-0">
                            <i className="bi bi-shield-lock-fill fs-3"></i>
                        </div>
                        <div>
                            <h6 className="fw-bold mb-1 text-primary">Admin Notice — Personal vs System Records</h6>
                            <p className="small text-muted mb-0">
                                This screen shows <strong>personal</strong> donor records (the admin account has 0 personal donations). To view and filter all complete donations across all registered donors and patients in Pakistan, access the <strong>System Donations Ledger</strong>.
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/admin/donations"
                        className="btn btn-primary rounded-pill px-4 py-2 fw-semibold text-nowrap shadow-sm"
                    >
                        View All System Donations →
                    </Link>
                </div>
            )}

            {formSuccess && <div className="alert alert-success rounded-4">{formSuccess}</div>}

            {showForm && (
                <form onSubmit={submitExternal} className="white-card p-4 mb-4">
                    <h5 className="fw-bold mb-1"><i className="bi bi-heart-pulse text-danger me-2"></i>Report a Donation Made Outside BloodConnect</h5>
                    <p className="text-muted small mb-3">Donated at a blood camp, hospital or blood bank? Record it here. An admin will verify it, then it counts toward your history and your 90-day recovery period.</p>
                    {formError && <div className="alert alert-danger py-2">{formError}</div>}
                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label small fw-bold">Donation Date *</label>
                            <input type="date" className="form-control" required max={new Date().toISOString().split('T')[0]}
                                value={form.donation_date} onChange={(e) => setForm({ ...form, donation_date: e.target.value })} />
                        </div>
                        <div className="col-md-5">
                            <label className="form-label small fw-bold">Camp / Hospital / Organization Name *</label>
                            <input type="text" className="form-control" required maxLength={150} placeholder="e.g. Red Crescent Blood Camp"
                                value={form.camp_name} onChange={(e) => setForm({ ...form, camp_name: e.target.value })} />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label small fw-bold">Units</label>
                            <input type="number" className="form-control" min={1} max={5}
                                value={form.units} onChange={(e) => setForm({ ...form, units: Number(e.target.value) || 1 })} />
                        </div>
                        <div className="col-md-12">
                            <label className="form-label small fw-bold">Location / City *</label>
                            <input type="text" className="form-control" required maxLength={200} placeholder="e.g. Liaquat Hospital, Karachi"
                                value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                        </div>
                        <div className="col-md-12">
                            <label className="form-label small fw-bold">Notes (receipt / donor card number, optional)</label>
                            <textarea className="form-control" rows={2} maxLength={500}
                                value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                        </div>
                        <div className="col-12">
                            <div className="form-check">
                                <input className="form-check-input" type="checkbox" id="truthful" checked={form.agreed_truthful}
                                    onChange={(e) => setForm({ ...form, agreed_truthful: e.target.checked })} />
                                <label className="form-check-label small" htmlFor="truthful">I certify that this donation information is true.</label>
                            </div>
                        </div>
                        <div className="col-12 d-flex gap-2">
                            <button type="submit" className="btn btn-danger rounded-pill px-4" disabled={submitting || !form.agreed_truthful}>
                                {submitting ? 'Submitting...' : 'Submit for Verification'}
                            </button>
                            <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </div>
                </form>
            )}

            {/* 4 KPI Cards */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="white-card p-4 text-center" style={{ borderBottom: '3px solid #dc3545' }}>
                        <i className="bi bi-heart-fill text-danger fs-3 mb-2 d-block"></i>
                        <h2 className="fw-bold mb-1">{totalDonations}</h2>
                        <span className="small text-muted fw-bold">Total Donations</span>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="white-card p-4 text-center" style={{ borderBottom: '3px solid #1D3557' }}>
                        <i className="bi bi-droplet-fill text-danger fs-3 mb-2 d-block"></i>
                        <h2 className="fw-bold mb-1">{totalUnits}</h2>
                        <span className="small text-muted fw-bold">Total Units Donated</span>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="white-card p-4 text-center" style={{ borderBottom: '3px solid #198754' }}>
                        <i className="bi bi-people-fill text-success fs-3 mb-2 d-block"></i>
                        <h2 className="fw-bold mb-1">{livesImpacted}</h2>
                        <span className="small text-muted fw-bold">Lives Impacted</span>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="white-card p-4 text-center" style={{ borderBottom: '3px solid #6f42c1' }}>
                        <i className="bi bi-calendar-check-fill fs-3 mb-2 d-block" style={{ color: '#6f42c1' }}></i>
                        <h4 className="fw-bold mb-1">{lastDonationDate || 'None'}</h4>
                        <span className="small text-muted fw-bold">Last Donation</span>
                    </div>
                </div>
            </div>

            {/* Table Card */}
            <div className="white-card p-4 mb-4">
                <h5 className="fw-bold mb-3 d-flex align-items-center">
                    <i className="bi bi-list-task text-danger me-2"></i> All Donations
                </h5>

                {loading ? (
                    <div className="text-center py-4">
                        <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : donations.length === 0 ? (
                    <div className="text-center py-4">
                        <p className="text-muted mb-2">No personal donations recorded for this account.</p>
                        {user?.role === 'admin' && (
                            <Link to="/admin/donations" className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold">
                                <i className="bi bi-heart-pulse-fill me-1"></i> Open System Donations Ledger (15 Records)
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle">
                            <thead className="table-light small text-muted text-uppercase">
                                <tr>
                                    <th>#</th>
                                    <th>Date</th>
                                    <th>Blood Group</th>
                                    <th>Units</th>
                                    <th>Source</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {donations.map((d, index) => (
                                    <tr key={d.id}>
                                        <td className="text-muted small">{index + 1}</td>
                                        <td className="small">
                                            <i className="bi bi-calendar text-danger me-1"></i> {d.donation_date}
                                        </td>
                                        <td>
                                            <span className="badge-blood-pill">{d.blood_group}</span>
                                        </td>
                                        <td className="small fw-bold">{d.units} unit(s)</td>
                                        <td className="small">
                                            {d.source === 'external'
                                                ? <span><i className="bi bi-geo-alt text-danger me-1"></i>{d.camp_name}<br /><span className="text-muted">{d.location}</span></span>
                                                : <span className="text-muted">Blood request</span>}
                                        </td>
                                        <td>{statusBadge(d.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Navy Bottom Motivation Banner (Matching Screenshot 7) */}
            <div
                className="p-4 rounded-3 text-white text-center position-relative shadow-sm"
                style={{ backgroundColor: '#1b2a4a', borderLeft: '4px solid #dc3545' }}
            >
                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                    <i className="bi bi-droplet-fill text-danger fs-4"></i>
                    <h5 className="fw-bold m-0">You're a Life Saver!</h5>
                </div>
                <p className="small text-white-50 m-0">
                    With {totalDonations} donation(s) and {totalUnits} unit(s) donated, you've potentially impacted {livesImpacted} lives. Thank you for your incredible generosity!
                </p>
            </div>
        </div>
    );
};
