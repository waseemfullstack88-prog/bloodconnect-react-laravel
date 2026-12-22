import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { BloodGroup, UserRole } from '../../types';
import { PAKISTAN_CITIES } from '../../constants/cities';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    const [role, setRole] = useState<UserRole>('donor');
    const [name, setName] = useState('');
    const [fatherName, setFatherName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
    const [city, setCity] = useState('');
    const [customCity, setCustomCity] = useState('');
    const [phone, setPhone] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [sameAsPhone, setSameAsPhone] = useState(true);
    const [cnic, setCnic] = useState('');
    const [gender, setGender] = useState('Male');

    // Donor fields
    const [dob, setDob] = useState('');
    const [lastDonationDate, setLastDonationDate] = useState('');
    const [neverDonated, setNeverDonated] = useState(true);

    // Recipient fields
    const [needsBloodFor, setNeedsBloodFor] = useState('Myself');
    const [patientCnic, setPatientCnic] = useState('');
    const [willingToDonate, setWillingToDonate] = useState(false);

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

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

    const handleCnicChange = (val: string) => {
        const formatted = formatCnic(val);
        setCnic(formatted);
        if (role === 'recipient' && needsBloodFor === 'Myself') {
            setPatientCnic(formatted);
        }
    };

    const handleNeedsBloodForChange = (val: string) => {
        setNeedsBloodFor(val);
        if (val === 'Myself') {
            setPatientCnic(cnic);
        }
    };

    const handlePhoneChange = (val: string) => {
        const clean = val.replace(/[^0-9]/g, '').slice(0, 11);
        setPhone(clean);
        if (sameAsPhone) {
            setWhatsappNumber(clean);
        }
    };

    const handleSameAsPhoneToggle = (checked: boolean) => {
        setSameAsPhone(checked);
        if (checked) {
            setWhatsappNumber(phone);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);
        setFieldErrors({});

        const finalCity = (city === '__other__' ? customCity.trim() : city).trim();
        if (!finalCity) {
            setErrorMessage('Please select or write your city name.');
            setLoading(false);
            return;
        }

        const payload: any = {
            role,
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
            blood_group: bloodGroup,
            phone,
            whatsapp_number: sameAsPhone ? phone : whatsappNumber,
            cnic,
            city: finalCity,
        };

        if (role === 'donor') {
            payload.dob = dob || undefined;
            payload.last_donation_date = neverDonated ? null : (lastDonationDate || null);
        } else {
            payload.needs_blood_for = needsBloodFor;
            payload.patient_cnic = needsBloodFor === 'Myself' ? cnic : (patientCnic || undefined);
            payload.willing_to_donate = willingToDonate;

            if (needsBloodFor === 'Myself' && patientCnic && patientCnic !== cnic) {
                setErrorMessage('When requesting blood for "Myself", Patient CNIC must match your own CNIC.');
                setLoading(false);
                return;
            }
        }

        try {
            await api.post('/api/v1/auth/register', payload);
            navigate(`/verify-otp?email=${encodeURIComponent(email)}&role=${role}`);
        } catch (err: any) {
            setErrorMessage(err.message || 'Registration failed. Please check the form.');
            if (err.errors) {
                setFieldErrors(err.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center py-5 auth-page-bg">
            <div className="w-100" style={{ maxWidth: '640px', margin: '0 16px' }}>
                <div className="white-card overflow-hidden shadow-sm" style={{ borderRadius: '16px' }}>
                    {/* Dark Navy Header Section (Matching Screenshot) */}
                    <div className="card-header-navy">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                            style={{ width: '48px', height: '48px', backgroundColor: 'rgba(220, 53, 69, 0.25)' }}
                        >
                            <i className="bi bi-heart-pulse text-danger fs-4"></i>
                        </div>
                        <h3>{role === 'donor' ? 'Register as Donor' : 'Register as Recipient'}</h3>
                        <p className="subtitle">Join Our Blood-Saving Community</p>
                    </div>

                    {/* White Form Card Body */}
                    <div className="p-4 p-md-4">
                        {errorMessage && (
                            <div className="alert alert-danger d-flex align-items-center py-2 small mb-3">
                                <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
                                <div>{errorMessage}</div>
                            </div>
                        )}

                        {/* Role Selector: I WANT TO REGISTER AS */}
                        <div className="text-center mb-3">
                            <span className="small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>
                                I WANT TO REGISTER AS
                            </span>
                            <div className="d-flex gap-2 mt-2">
                                <button
                                    type="button"
                                    className={`btn flex-grow-1 py-2 fw-bold small rounded-3 d-flex flex-column align-items-center ${
                                        role === 'donor'
                                            ? 'btn-danger text-white'
                                            : 'btn-outline-secondary bg-white text-dark border'
                                    }`}
                                    onClick={() => setRole('donor')}
                                >
                                    <i className="bi bi-heart-pulse mb-1"></i>
                                    <span>Donor</span>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 400, opacity: 0.9 }}>I want to donate</span>
                                </button>
                                <button
                                    type="button"
                                    className={`btn flex-grow-1 py-2 fw-bold small rounded-3 d-flex flex-column align-items-center ${
                                        role === 'recipient'
                                            ? 'btn-danger text-white'
                                            : 'btn-outline-secondary bg-white text-dark border'
                                    }`}
                                    onClick={() => setRole('recipient')}
                                >
                                    <i className="bi bi-droplet mb-1"></i>
                                    <span>Recipient</span>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 400, opacity: 0.9 }}>I need blood</span>
                                </button>
                            </div>
                        </div>

                        {/* Yellow SOP Box (Matching Screenshot) */}
                        <div className="alert-sop">
                            <div className="title">
                                <i className="bi bi-exclamation-triangle-fill"></i>
                                Important Registration Disclaimer & SOPs:
                            </div>
                            <ul>
                                <li><strong>Always</strong> test blood medically before donating or receiving.</li>
                                <li><strong>Verify</strong> the identity of the person (Check original CNIC).</li>
                                <li>Ensure you are donating to a deserving and verified patient.</li>
                                <li>BloodConnect is a connecting platform and holds no medical liability.</li>
                                <li>You can register both a Donor and Recipient profile using the same email.</li>
                            </ul>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                {/* Full Name */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                                        placeholder="e.g. Ali Khan"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                    {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name[0]}</div>}
                                </div>

                                {/* Blood Group */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Blood Group *
                                    </label>
                                    <select
                                        className={`form-select ${fieldErrors.blood_group ? 'is-invalid' : ''}`}
                                        value={bloodGroup}
                                        onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                                        required
                                    >
                                        <option value="">Choose blood group</option>
                                        {bloodGroups.map((bg) => (
                                            <option key={bg} value={bg}>{bg}</option>
                                        ))}
                                    </select>
                                    {fieldErrors.blood_group && <div className="invalid-feedback">{fieldErrors.blood_group[0]}</div>}
                                </div>

                                {/* Father Name */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Father Name *
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Tariq Khan"
                                        value={fatherName}
                                        onChange={(e) => setFatherName(e.target.value)}
                                    />
                                </div>

                                {/* City (All Cities of Pakistan + Custom option) */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        City *
                                    </label>
                                    <select
                                        className={`form-select ${fieldErrors.city ? 'is-invalid' : ''}`}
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
                                        <option value="">Choose or write city</option>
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
                                                    className="form-control"
                                                    placeholder="Enter your city name..."
                                                    value={customCity}
                                                    onChange={(e) => setCustomCity(e.target.value)}
                                                    autoFocus
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => { setCity(''); setCustomCity(''); }}
                                                    title="Back to list"
                                                >
                                                    ← List
                                                </button>
                                            </div>
                                            <div className="form-text small" style={{ fontSize: '0.75rem' }}>
                                                City not in list? Write it here.
                                            </div>
                                        </div>
                                    )}
                                    {fieldErrors.city && <div className="invalid-feedback">{fieldErrors.city[0]}</div>}
                                </div>

                                {/* Email Address */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                    {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email[0]}</div>}
                                </div>

                                {/* Phone Number */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        className={`form-control ${fieldErrors.phone ? 'is-invalid' : ''}`}
                                        placeholder="03xxxxxxxxx"
                                        value={phone}
                                        onChange={(e) => handlePhoneChange(e.target.value)}
                                        required
                                    />
                                    <div className="form-text small text-muted" style={{ fontSize: '0.7rem' }}>
                                        Format: 03001234567
                                    </div>
                                    {fieldErrors.phone && <div className="invalid-feedback">{fieldErrors.phone[0]}</div>}
                                </div>

                                {/* WhatsApp Number */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        WhatsApp Number *
                                    </label>
                                    <input
                                        type="tel"
                                        className={`form-control ${fieldErrors.whatsapp_number ? 'is-invalid' : ''}`}
                                        placeholder="03xxxxxxxxx"
                                        value={sameAsPhone ? phone : whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value)}
                                        disabled={sameAsPhone}
                                    />
                                    <div className="form-check mt-1">
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="samePhone"
                                            checked={sameAsPhone}
                                            onChange={(e) => handleSameAsPhoneToggle(e.target.checked)}
                                        />
                                        <label className="form-check-label small text-muted" htmlFor="samePhone" style={{ fontSize: '0.75rem' }}>
                                            Same as Phone number above
                                        </label>
                                    </div>
                                    {fieldErrors.whatsapp_number && <div className="invalid-feedback">{fieldErrors.whatsapp_number[0]}</div>}
                                </div>

                                {/* CNIC */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        CNIC *
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-control ${fieldErrors.cnic ? 'is-invalid' : ''}`}
                                        placeholder="12345-1234567-1"
                                        value={cnic}
                                        onChange={(e) => handleCnicChange(e.target.value)}
                                        required
                                    />
                                    <div className="form-text small text-muted" style={{ fontSize: '0.7rem' }}>
                                        Format: 12345-1234567-1
                                    </div>
                                    {fieldErrors.cnic && <div className="invalid-feedback">{fieldErrors.cnic[0]}</div>}
                                </div>

                                {/* Role-Specific Fields */}
                                {role === 'donor' ? (
                                    <>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                                Date of Birth *
                                            </label>
                                            <input
                                                type="date"
                                                className={`form-control ${fieldErrors.dob ? 'is-invalid' : ''}`}
                                                value={dob}
                                                onChange={(e) => setDob(e.target.value)}
                                                max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                                                required
                                            />
                                            {fieldErrors.dob && <div className="invalid-feedback">{fieldErrors.dob[0]}</div>}
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                                Gender *
                                            </label>
                                            <select
                                                className="form-select"
                                                value={gender}
                                                onChange={(e) => setGender(e.target.value)}
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="col-12">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <label className="form-label small fw-bold text-muted text-uppercase m-0" style={{ fontSize: '0.75rem' }}>
                                                    Last Donation Date
                                                </label>
                                                <div className="form-check m-0">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="neverDonatedCheck"
                                                        checked={neverDonated}
                                                        onChange={(e) => setNeverDonated(e.target.checked)}
                                                    />
                                                    <label className="form-check-label small text-muted" htmlFor="neverDonatedCheck" style={{ fontSize: '0.75rem' }}>
                                                        Never Donated
                                                    </label>
                                                </div>
                                            </div>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={neverDonated ? '' : lastDonationDate}
                                                onChange={(e) => setLastDonationDate(e.target.value)}
                                                disabled={neverDonated}
                                                max={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                                Needs Blood For *
                                            </label>
                                            <select
                                                className="form-select"
                                                value={needsBloodFor}
                                                onChange={(e) => handleNeedsBloodForChange(e.target.value)}
                                                required
                                            >
                                                <option value="Myself">Myself</option>
                                                <option value="Family Member">Family Member</option>
                                                <option value="Friend">Friend</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <label className="form-label small fw-bold text-muted text-uppercase m-0" style={{ fontSize: '0.75rem' }}>
                                                    Patient CNIC {needsBloodFor === 'Myself' ? '*' : '(Optional)'}
                                                </label>
                                                {needsBloodFor === 'Myself' && (
                                                    <span className="badge bg-light text-primary border small py-0 px-1" style={{ fontSize: '0.7rem' }}>
                                                        <i className="bi bi-lock-fill me-1"></i> Auto-matched
                                                    </span>
                                                )}
                                            </div>
                                            <input
                                                type="text"
                                                className={`form-control ${fieldErrors.patient_cnic ? 'is-invalid' : ''} ${needsBloodFor === 'Myself' ? 'bg-light' : ''}`}
                                                placeholder="12345-1234567-1"
                                                value={needsBloodFor === 'Myself' ? cnic : patientCnic}
                                                onChange={(e) => {
                                                    if (needsBloodFor !== 'Myself') {
                                                        setPatientCnic(formatCnic(e.target.value));
                                                    }
                                                }}
                                                readOnly={needsBloodFor === 'Myself'}
                                            />
                                            {fieldErrors.patient_cnic && <div className="invalid-feedback">{fieldErrors.patient_cnic[0]}</div>}
                                        </div>

                                        <div className="col-12">
                                            <div className="form-check p-3 bg-light rounded-3 border">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input ms-0 me-2"
                                                    id="willingCheck"
                                                    checked={willingToDonate}
                                                    onChange={(e) => setWillingToDonate(e.target.checked)}
                                                />
                                                <label className="form-check-label small fw-bold text-dark" htmlFor="willingCheck">
                                                    Willing to Donate Blood?
                                                </label>
                                                <div className="small text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                                    Checking this allows you to appear in donor searches, receive emergency alerts, and save lives!
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Password */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Password *
                                    </label>
                                    <div className="input-group">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                                            placeholder="Min. 8 characters"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowPassword(!showPassword)}
                                            tabIndex={-1}
                                        >
                                            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                    {fieldErrors.password && <div className="invalid-feedback d-block">{fieldErrors.password[0]}</div>}
                                </div>

                                {/* Confirm Password */}
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                                        Confirm Password *
                                    </label>
                                    <div className="input-group">
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            className="form-control"
                                            placeholder="Repeat password"
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            tabIndex={-1}
                                        >
                                            <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-danger w-100 py-2 mt-4 fw-bold"
                                style={{ borderRadius: '8px' }}
                                disabled={loading}
                            >
                                <i className="bi bi-person-badge me-2"></i>
                                {loading
                                    ? 'Creating Account...'
                                    : role === 'donor'
                                    ? 'Create My Donor Profile'
                                    : 'Create My Recipient Profile'}
                            </button>
                        </form>

                        <div className="text-center mt-3 pt-3 border-top small text-muted">
                            Already a member?{' '}
                            <Link to="/login" className="text-danger fw-bold text-decoration-none">
                                Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
