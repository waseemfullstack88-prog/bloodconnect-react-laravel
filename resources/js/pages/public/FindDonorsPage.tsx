import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { BloodGroup } from '../../types';
import { PAKISTAN_CITIES } from '../../constants/cities';

interface DonorListItem {
    id: number;
    name: string;
    blood_group: BloodGroup;
    city: string;
    phone: string;
    whatsapp_number: string;
    donations_count: number;
    is_eligible: boolean;
    days_until_eligible: number;
    recovery_percentage: number;
    last_donation_date?: string | null;
}

export const FindDonorsPage: React.FC = () => {
    const { user } = useAuth();
    const [donors, setDonors] = useState<DonorListItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [selectedGroup, setSelectedGroup] = useState<string>('all');
    const [selectedCity, setSelectedCity] = useState<string>('all');
    const [customCity, setCustomCity] = useState<string>('');

    // Recipients can only see donors of their own blood group
    const lockedGroup = user?.role === 'recipient' && user.blood_group ? user.blood_group : null;

    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    // Direct Request Modal State for Recipients
    const [selectedDonorForRequest, setSelectedDonorForRequest] = useState<DonorListItem | null>(null);
    const [isDirectModalOpen, setIsDirectModalOpen] = useState(false);
    const [patientName, setPatientName] = useState(user?.name || '');
    const [unitsNeeded, setUnitsNeeded] = useState(1);
    const [hospitalLocation, setHospitalLocation] = useState('');
    const [contactPhone, setContactPhone] = useState(user?.phone || '');
    const [notes, setNotes] = useState('');
    const [submittingDirect, setSubmittingDirect] = useState(false);
    const [directError, setDirectError] = useState<string | null>(null);
    const [successBanner, setSuccessBanner] = useState<string | null>(null);

    const openDirectModal = (donor: DonorListItem) => {
        setSelectedDonorForRequest(donor);
        setPatientName(user?.name || '');
        setUnitsNeeded(1);
        setHospitalLocation('');
        setContactPhone(user?.phone || '');
        setNotes('');
        setDirectError(null);
        setIsDirectModalOpen(true);
    };

    const handleSendDirectRequestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDonorForRequest) return;

        setSubmittingDirect(true);
        setDirectError(null);

        try {
            const res = await api.post<{ message: string }>('/api/v1/direct-requests', {
                donor_id: selectedDonorForRequest.id,
                units: unitsNeeded,
                hospital_location: hospitalLocation,
                patient_name: patientName,
                contact_phone: contactPhone,
                message: notes,
            });

            setIsDirectModalOpen(false);
            setSuccessBanner(res.message || 'Direct blood request sent to donor successfully!');
        } catch (err: any) {
            setDirectError(err.message || 'Failed to send direct blood request.');
        } finally {
            setSubmittingDirect(false);
        }
    };

    const fetchDonors = async (
        searchVal = search,
        groupVal = selectedGroup,
        cityVal = selectedCity === '__other__' ? customCity : selectedCity
    ) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchVal && searchVal.trim()) params.append('search', searchVal.trim());
            const effectiveGroup = lockedGroup ?? groupVal;
            if (effectiveGroup && effectiveGroup !== 'all') params.append('blood_group', effectiveGroup);
            if (cityVal && cityVal !== 'all' && cityVal !== '__other__' && cityVal.trim()) {
                params.append('city', cityVal.trim());
            }

            const res = await api.get<{ donors: { data: DonorListItem[] } }>(
                `/api/v1/public/donors?${params.toString()}`
            );
            setDonors(res.donors.data);
        } catch (err) {
            console.error('Failed to load donors:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedCity !== '__other__') {
            fetchDonors(search, selectedGroup, selectedCity);
        }
    }, [selectedGroup, selectedCity, lockedGroup]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        fetchDonors(search, selectedGroup, selectedCity === '__other__' ? customCity : selectedCity);
    };

    const handleClearAll = () => {
        setSearch('');
        setSelectedGroup('all');
        setSelectedCity('all');
        setCustomCity('');
        fetchDonors('', 'all', 'all');
    };

    const formatWhatsAppLink = (number: string, donorName: string, bloodGroup: string) => {
        const clean = number.replace(/[^0-9]/g, '');
        const international = clean.startsWith('0') ? '92' + clean.substring(1) : clean;
        const msg = encodeURIComponent(`Assalam-o-Alaikum ${donorName}, I found your profile on BloodConnect. We urgently require ${bloodGroup} blood donation. Could you please help?`);
        return `https://wa.me/${international}?text=${msg}`;
    };

    return (
        <div className="container py-5 flex-grow-1">
            {/* Header (Matching Screenshot) */}
            <div className="text-center mb-4">
                <span className="text-danger small fw-bold text-uppercase tracking-wider">
                    CONNECT WITH HEROES
                </span>
                <h1 className="fw-bold display-5 mt-1 mb-2">
                    Find Blood <span className="text-danger">Donors</span>
                </h1>
                <p className="text-muted small">
                    All donors listed are currently eligible to donate.
                    {lockedGroup && <strong className="d-block text-danger mt-1">Showing only {lockedGroup} donors, matching your blood group.</strong>}
                </p>
            </div>

            {/* Success Banner */}
            {successBanner && (
                <div className="alert alert-success alert-dismissible fade show d-flex align-items-center py-3 mb-4 rounded-3 shadow-sm" role="alert">
                    <i className="bi bi-check-circle-fill fs-4 me-3 text-success"></i>
                    <div className="flex-grow-1">
                        <h6 className="fw-bold mb-0">Request Sent!</h6>
                        <span className="small">{successBanner}</span>
                    </div>
                    <button type="button" className="btn-close" onClick={() => setSuccessBanner(null)}></button>
                </div>
            )}

            {/* Guest Login Prompt Banner (Matching Old Project) */}
            {!user && (
                <div
                    className="alert border-0 rounded-4 px-4 py-3 d-flex align-items-center gap-3 mb-4 shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #fff3cd, #ffeeba)', borderLeft: '4px solid #f59e0b' }}
                >
                    <i className="bi bi-lock-fill fs-4 text-warning flex-shrink-0"></i>
                    <div>
                        <strong>Login required to contact donors.</strong>
                        <span className="text-muted"> Create an account or sign in to view contact details and connect with donors directly.</span>
                    </div>
                    <Link
                        to="/login"
                        className="btn btn-sm btn-warning rounded-pill px-3 ms-auto fw-bold text-dark text-nowrap"
                    >
                        Login / Register
                    </Link>
                </div>
            )}

            {/* Filter Bar (Matching Screenshot) */}
            <div className="white-card p-4 mb-5">
                <form onSubmit={handleSearchSubmit}>
                    <div className="row g-3 align-items-end">
                        <div className="col-md-4">
                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                Donor Name
                            </label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0">
                                    <i className="bi bi-person text-danger"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0"
                                    placeholder="Search by name..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                Blood Group
                            </label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0">
                                    <i className="bi bi-droplet-fill text-danger"></i>
                                </span>
                                <select
                                    className="form-select border-start-0"
                                    value={lockedGroup ?? selectedGroup}
                                    disabled={!!lockedGroup}
                                    onChange={(e) => setSelectedGroup(e.target.value)}
                                >
                                    <option value="all">Any</option>
                                    {bloodGroups.map((g) => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                City
                            </label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0">
                                    <i className="bi bi-geo-alt-fill text-danger"></i>
                                </span>
                                <select
                                    className="form-select border-start-0"
                                    value={selectedCity}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedCity(val);
                                        if (val !== '__other__') {
                                            setCustomCity('');
                                        }
                                    }}
                                >
                                    <option value="all">Any</option>
                                    {PAKISTAN_CITIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                    <option value="__other__">✍️ Other (Type City)...</option>
                                </select>
                            </div>
                            {selectedCity === '__other__' && (
                                <div className="mt-2">
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Type your city name..."
                                            value={customCity}
                                            onChange={(e) => setCustomCity(e.target.value)}
                                            autoFocus
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => {
                                                setSelectedCity('all');
                                                setCustomCity('');
                                                fetchDonors(search, selectedGroup, 'all');
                                            }}
                                            title="Back to dropdown"
                                        >
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-md-2 d-flex gap-2">
                            <button type="submit" className="btn btn-danger flex-grow-1 fw-bold" style={{ borderRadius: '8px' }}>
                                Search
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={handleClearAll}
                                style={{ borderRadius: '8px' }}
                            >
                                Clear All
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Donors Grid (Matching Screenshots 9 & 10) */}
            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading donors...</span>
                    </div>
                </div>
            ) : donors.length === 0 ? (
                <div className="white-card p-5 text-center my-4">
                    <i className="bi bi-person-x display-4 text-muted mb-3 d-block"></i>
                    <h5 className="fw-bold">No donors found</h5>
                    <p className="text-muted small">
                        No donors matched your current filter criteria. Try expanding your search or selecting "Any".
                    </p>
                    <button className="btn btn-outline-danger btn-sm" onClick={handleClearAll}>
                        Clear All Filters
                    </button>
                </div>
            ) : (
                <div className="row g-4">
                    {donors.map((donor) => {
                        const isNeverDonated = donor.is_eligible && !donor.last_donation_date;
                        const isEligibleWithHistory = donor.is_eligible && !!donor.last_donation_date;
                        const isResting = !donor.is_eligible;

                        return (
                            <div key={donor.id} className="col-md-6 col-lg-4">
                                <div className="white-card overflow-hidden h-100 d-flex flex-column justify-content-between">
                                    {/* Top Status Strip */}
                                    {isNeverDonated && (
                                        <div className="py-1 px-3 d-flex align-items-center" style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', fontSize: '0.75rem', fontWeight: 600 }}>
                                            <span className="rounded-circle bg-success me-2" style={{ width: '8px', height: '8px', display: 'inline-block' }}></span>
                                            Available Now — Never Donated
                                        </div>
                                    )}
                                    {isEligibleWithHistory && (
                                        <div className="py-1 px-3 d-flex align-items-center" style={{ backgroundColor: '#e0f2f1', color: '#00695c', fontSize: '0.75rem', fontWeight: 600 }}>
                                            <i className="bi bi-check-circle-fill me-2"></i>
                                            Eligible — Last donated: {donor.last_donation_date}
                                        </div>
                                    )}
                                    {isResting && (
                                        <div className="py-1 px-3 d-flex align-items-center" style={{ backgroundColor: '#dc3545', color: '#ffffff', fontSize: '0.75rem', fontWeight: 600 }}>
                                            <i className="bi bi-heart-fill me-2"></i>
                                            Resting Life Saver — Saved a life recently!
                                        </div>
                                    )}

                                    {/* Card Content */}
                                    <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                                        <div>
                                            <div className="d-flex align-items-center gap-3 mb-3">
                                                <div className="badge-blood-square">
                                                    {donor.blood_group}
                                                </div>
                                                <div>
                                                    <h5 className="fw-bold mb-1">{donor.name}</h5>
                                                    <div className="small text-muted mb-1">
                                                        <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                                                        {donor.city}, Pakistan
                                                    </div>
                                                    <div>
                                                        {isNeverDonated && (
                                                            <>
                                                                <span className="badge bg-success rounded-pill px-2 py-1 me-1 small">Available Now</span>
                                                                <span className="badge bg-warning text-dark rounded-pill px-2 py-1 small">⭐ First Time Donor</span>
                                                            </>
                                                        )}
                                                        {isEligibleWithHistory && (
                                                            <span className="badge bg-success rounded-pill px-2 py-1 small">Available</span>
                                                        )}
                                                        {isResting && (
                                                            <span className="badge rounded-pill px-2 py-1 small" style={{ backgroundColor: '#6f42c1', color: 'white' }}>
                                                                Life Saver (Resting)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Details Box */}
                                            <div className="bg-light p-3 rounded-3 mb-3 small">
                                                <div className="text-muted mb-1">
                                                    <i className="bi bi-calendar text-danger me-2"></i>
                                                    Last Donation: <strong>{donor.last_donation_date || 'Never Donated'}</strong>
                                                </div>
                                                <div className="text-muted">
                                                    <i className="bi bi-award text-danger me-2"></i>
                                                    Total Donations: <strong>{donor.donations_count} time(s)</strong>
                                                </div>
                                                {isResting && (
                                                    <div className="mt-2 pt-2 border-top">
                                                        <div className="text-muted mb-1">
                                                            <i className="bi bi-calendar-check text-purple me-2"></i>
                                                            Life Saved On: <strong>{donor.last_donation_date}</strong>
                                                        </div>
                                                        <div className="text-muted">
                                                            <i className="bi bi-clock-history text-purple me-2"></i>
                                                            Recovery: <strong>Resting (Eligible in {donor.days_until_eligible} days)</strong>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="pt-2">
                                            {isResting ? (
                                                <button className="btn btn-secondary w-100 disabled py-2" style={{ borderRadius: '8px' }}>
                                                    <i className="bi bi-lock-fill me-2"></i>
                                                    Unavailable (Resting)
                                                </button>
                                            ) : user ? (
                                                <div className="d-flex flex-column gap-2 w-100">
                                                    {user.role === 'recipient' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openDirectModal(donor)}
                                                            className="btn btn-danger w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                                            style={{ borderRadius: '8px', backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                                        >
                                                            <i className="bi bi-droplet-half"></i> Request Blood
                                                        </button>
                                                    )}
                                                    <div className="d-flex gap-2">
                                                        <a
                                                            href={`tel:${donor.phone}`}
                                                            className={`btn ${user.role === 'recipient' ? 'btn-outline-danger' : 'btn-danger'} flex-grow-1 py-2 fw-bold d-flex align-items-center justify-content-center`}
                                                            style={{ borderRadius: '8px' }}
                                                        >
                                                            <i className="bi bi-telephone-fill me-2"></i> Call Now
                                                        </a>
                                                        <a
                                                            href={formatWhatsAppLink(donor.whatsapp_number, donor.name, donor.blood_group)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-success px-3 py-2 d-flex align-items-center justify-content-center"
                                                            style={{ borderRadius: '8px' }}
                                                            title="WhatsApp Donor"
                                                        >
                                                            <i className="bi bi-whatsapp fs-5"></i>
                                                        </a>
                                                    </div>
                                                </div>
                                            ) : (
                                                <Link
                                                    to="/login"
                                                    className="d-flex align-items-center justify-content-center gap-2 text-decoration-none rounded-3 py-2 px-3 fw-semibold small w-100"
                                                    style={{
                                                        background: 'linear-gradient(135deg,#f3f4f6,#e5e7eb)',
                                                        color: '#374151',
                                                        border: '1.5px dashed #9ca3af',
                                                    }}
                                                >
                                                    <i className="bi bi-lock-fill text-warning"></i> 🔒 Login to Contact Donor
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Direct Blood Request Modal for Recipient */}
            {isDirectModalOpen && selectedDonorForRequest && (
                <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <div className="modal-header border-0 pb-0">
                                <div>
                                    <h5 className="modal-title fw-bold" style={{ color: '#1D3557' }}>
                                        <i className="bi bi-droplet-half text-danger me-2"></i>
                                        Request Blood from {selectedDonorForRequest.name}
                                    </h5>
                                    <span className="small text-muted">
                                        This direct 1-on-1 request will be sent specifically to this donor.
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

                                    {/* Blood Group & Units */}
                                    <div className="row g-2 mb-3">
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Blood Group</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3 bg-light fw-bold text-danger"
                                                value={selectedDonorForRequest.blood_group}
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
                                            placeholder="e.g. Services Hospital, Lahore"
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

                                    {/* Notes */}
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
                                        disabled={submittingDirect}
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
