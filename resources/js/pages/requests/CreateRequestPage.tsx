import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { BloodGroup, UrgencyLevel } from '../../types';

export const CreateRequestPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [patientName, setPatientName] = useState('');
    const [patientCnic, setPatientCnic] = useState('');
    const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
    const [units, setUnits] = useState(1);
    const [hospitalLocation, setHospitalLocation] = useState('');
    const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('Normal');
    const [description, setDescription] = useState('');

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    // Recipients can only request their own blood group (donors of that group get the email)
    const lockedGroup: BloodGroup | null = user?.role === 'recipient' && user.blood_group ? (user.blood_group as BloodGroup) : null;

    const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const formatCnic = (val: string) => {
        const clean = val.replace(/[^0-9]/g, '').slice(0, 13);
        if (clean.length > 12) {
            return `${clean.slice(0, 5)}-${clean.slice(5, 12)}-${clean.slice(12)}`;
        } else if (clean.length > 5) {
            return `${clean.slice(0, 5)}-${clean.slice(5)}`;
        }
        return clean;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);
        setFieldErrors({});

        try {
            const res = await api.post('/api/v1/requests', {
                patient_name: patientName.trim(),
                patient_cnic: patientCnic.trim(),
                blood_group: lockedGroup ?? bloodGroup,
                units: Number(units),
                hospital_location: hospitalLocation.trim(),
                urgency_level: urgencyLevel,
                description: description.trim() || undefined,
            });

            navigate('/dashboard', {
                state: { message: res.message || 'Emergency blood request created and broadcast to eligible donors!' },
            });
        } catch (err: any) {
            setErrorMessage(err.message || 'Failed to submit blood request. Please check validation rules.');
            if (err.errors) {
                setFieldErrors(err.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 flex-grow-1 d-flex justify-content-center">
            <div className="w-100" style={{ maxWidth: '580px' }}>
                <div className="white-card overflow-hidden shadow-sm" style={{ borderRadius: '16px' }}>
                    {/* Dark Navy Header Section (Matching Screenshot 8) */}
                    <div className="card-header-navy">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                            style={{ width: '48px', height: '48px', backgroundColor: 'rgba(220, 53, 69, 0.25)' }}
                        >
                            <i className="bi bi-megaphone-fill text-danger fs-4"></i>
                        </div>
                        <h3>Post a Blood Request</h3>
                        <p className="subtitle">CONNECT WITH DONORS ACROSS PUNJAB</p>
                    </div>

                    <div className="p-4 p-md-4">
                        {/* Automatic Donor Alerts Notice */}
                        <div className="alert alert-primary py-2 px-3 small d-flex align-items-start mb-4" style={{ backgroundColor: '#ebf5ff', borderColor: '#b9ddff' }}>
                            <i className="bi bi-envelope-paper-fill text-primary fs-5 me-2 mt-1"></i>
                            <div>
                                <strong className="text-primary d-block">Automatic Donor Alerts</strong>
                                <span className="text-muted">
                                    Email notifications will be sent to <strong>all donors with a matching blood group</strong> automatically when you submit this request.
                                </span>
                            </div>
                        </div>

                        {errorMessage && (
                            <div className="alert alert-danger py-2 small mb-3">
                                {errorMessage}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                {/* Patient Name */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-person-fill text-danger me-1"></i>
                                        Patient Name *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.patient_name ? 'is-invalid' : ''}`}
                                        placeholder="e.g. Ali Ahmed"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        required
                                    />
                                    {fieldErrors.patient_name && (
                                        <div className="invalid-feedback">{fieldErrors.patient_name[0]}</div>
                                    )}
                                </div>

                                {/* Patient CNIC */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-card-text text-danger me-1"></i>
                                        Patient CNIC *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.patient_cnic ? 'is-invalid' : ''}`}
                                        placeholder="xxxxx-xxxxxxx-x"
                                        value={patientCnic}
                                        onChange={(e) => setPatientCnic(formatCnic(e.target.value))}
                                        required
                                    />
                                    {fieldErrors.patient_cnic && (
                                        <div className="invalid-feedback">{fieldErrors.patient_cnic[0]}</div>
                                    )}
                                </div>

                                {/* Blood Group Needed */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-droplet-fill text-danger me-1"></i>
                                        Blood Group Needed *{lockedGroup ? ' (your group)' : ''}
                                    </label>
                                    <select
                                        className={`form-select ${fieldErrors.blood_group ? 'is-invalid' : ''}`}
                                        value={lockedGroup ?? bloodGroup}
                                        disabled={!!lockedGroup}
                                        onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                                        required
                                    >
                                        <option value="">Choose blood group</option>
                                        {bloodGroups.map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                    {fieldErrors.blood_group && (
                                        <div className="invalid-feedback">{fieldErrors.blood_group[0]}</div>
                                    )}
                                </div>

                                {/* Number of Units */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-bag-plus-fill text-danger me-1"></i>
                                        Number of Units (Bags) *
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        className={`form-control ${fieldErrors.units ? 'is-invalid' : ''}`}
                                        placeholder="e.g. 2"
                                        value={units}
                                        onChange={(e) => setUnits(Number(e.target.value))}
                                        required
                                    />
                                    {fieldErrors.units && (
                                        <div className="invalid-feedback">{fieldErrors.units[0]}</div>
                                    )}
                                </div>

                                {/* Urgency Level */}
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-exclamation-circle-fill text-danger me-1"></i>
                                        Urgency Level *
                                    </label>
                                    <select
                                        className="form-select"
                                        value={urgencyLevel}
                                        onChange={(e) => setUrgencyLevel(e.target.value as UrgencyLevel)}
                                    >
                                        <option value="Normal">🟢 Normal</option>
                                        <option value="High">🟠 High</option>
                                        <option value="Critical">🔴 Critical</option>
                                    </select>
                                </div>

                                {/* Hospital / Location */}
                                <div className="col-12">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-hospital-fill text-danger me-1"></i>
                                        Hospital / Donation Location
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.hospital_location ? 'is-invalid' : ''}`}
                                        placeholder="e.g. Mayo Hospital, Lahore"
                                        value={hospitalLocation}
                                        onChange={(e) => setHospitalLocation(e.target.value)}
                                        required
                                    />
                                    {fieldErrors.hospital_location && (
                                        <div className="invalid-feedback">{fieldErrors.hospital_location[0]}</div>
                                    )}
                                </div>

                                {/* Contact Details Section */}
                                <div className="col-12 pt-2">
                                    <label className="form-label small fw-bold text-dark text-uppercase d-block" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-telephone-fill text-danger me-1"></i>
                                        Your Contact Details for Donors
                                    </label>

                                    <div className="alert alert-warning py-2 px-3 small d-flex align-items-center mb-3" style={{ backgroundColor: '#fff9db', borderColor: '#ffe066' }}>
                                        <i className="bi bi-lock-fill text-warning fs-6 me-2"></i>
                                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                            Donors will see this contact info when responding to your request. These are pre-filled from your profile.
                                        </span>
                                    </div>

                                    <div className="row g-2">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.7rem' }}>
                                                Phone Number
                                            </label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light">
                                                    <i className="bi bi-telephone text-muted"></i>
                                                </span>
                                                <input
                                                    type="text"
                                                    className="form-control bg-light"
                                                    value={user?.phone || '03487441956'}
                                                    readOnly
                                                />
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.7rem' }}>
                                                WhatsApp Number
                                            </label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light">
                                                    <i className="bi bi-whatsapp text-success"></i>
                                                </span>
                                                <input
                                                    type="text"
                                                    className="form-control bg-light"
                                                    value={user?.whatsapp_number || user?.phone || '03151955976'}
                                                    readOnly
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Information */}
                                <div className="col-12">
                                    <label className="form-label small fw-bold text-dark text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        <i className="bi bi-chat-left-text-fill text-danger me-1"></i>
                                        Additional Information
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        placeholder="Describe the reason or any additional details for the donor..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    ></textarea>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-danger w-100 py-2 mt-4 fw-bold"
                                style={{ borderRadius: '8px' }}
                                disabled={loading}
                            >
                                {loading ? 'Submitting Request...' : 'Submit Blood Request'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};
