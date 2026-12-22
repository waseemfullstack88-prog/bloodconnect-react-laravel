import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { PlatformStats, Story } from '../../types';

export const HomePage: React.FC = () => {
    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [stories, setStories] = useState<Story[]>([]);

    useEffect(() => {
        api.get<PlatformStats>('/api/v1/public/stats')
            .then(res => setStats(res))
            .catch(() => {});

        api.get<{ stories: Story[] }>('/api/v1/public/stories')
            .then(res => setStories(res.stories || []))
            .catch(() => {});
    }, []);

    return (
        <div className="flex-grow-1">
            {/* Hero Section (Matching Documentation Screenshot) */}
            <section
                className="text-center text-white py-5 px-3 position-relative"
                style={{
                    backgroundColor: '#1b2a4a',
                    backgroundImage: 'linear-gradient(rgba(27, 42, 74, 0.88), rgba(27, 42, 74, 0.92)), url("/images/hero_blood_donation.png")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    borderRadius: '0 0 32px 32px',
                    paddingTop: '4.5rem',
                    paddingBottom: '5rem',
                }}
            >
                <div className="container py-4" style={{ maxWidth: '840px' }}>
                    <h1 className="display-4 fw-bold mb-3">
                        Donate Blood, Save <span className="text-danger">Lives</span>.
                    </h1>
                    <p className="lead mb-4 text-white-50 mx-auto" style={{ maxWidth: '680px', fontSize: '1.05rem', lineHeight: '1.7' }}>
                        Become a hero in someone's life today. Join our unified virtual community of lifesavers across Pakistan and help us bridge the gap between donors and those in need.
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <Link to="/register" className="btn btn-danger rounded-pill px-4 py-2 fw-bold shadow-sm">
                            Register as Donor
                        </Link>
                        <Link to="/donors" className="btn btn-light rounded-pill px-4 py-2 text-dark fw-bold shadow-sm">
                            Find Donors
                        </Link>
                    </div>
                </div>
            </section>

            {/* Floating Statistics Section */}
            <section className="container" style={{ marginTop: '-40px', position: 'relative', zIndex: 10 }}>
                <div className="row g-3 justify-content-center">
                    <div className="col-md-4 col-lg-3">
                        <div className="white-card p-4 text-center">
                            <h2 className="display-5 fw-bold text-danger mb-0">
                                {stats ? stats.donor_count : 0}
                            </h2>
                            <p className="text-muted small fw-bold text-uppercase mt-1 mb-0">Verified Donors</p>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-3">
                        <div className="white-card p-4 text-center" style={{ border: '2px solid #dc3545' }}>
                            <h2 className="display-5 fw-bold text-danger mb-0">
                                {stats ? stats.hearts_healed : 0}
                            </h2>
                            <p className="text-muted small fw-bold text-uppercase mt-1 mb-0">Hearts Healed</p>
                        </div>
                    </div>
                    <div className="col-md-4 col-lg-3">
                        <div className="white-card p-4 text-center">
                            <h2 className="display-5 fw-bold text-danger mb-0" style={{ fontSize: '1.75rem', whiteSpace: 'nowrap' }}>
                                All Pakistan
                            </h2>
                            <p className="text-muted small fw-bold text-uppercase mt-1 mb-0">Active Network</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container py-5 mt-4">
                <div className="text-center mb-5">
                    <h6 className="text-danger fw-bold text-uppercase tracking-wider small mb-2">Why BloodConnect?</h6>
                    <h2 className="fw-bold display-5">A Smarter Way to <span className="text-danger">Donate</span></h2>
                </div>
                <div className="row g-4">
                    <div className="col-md-4">
                        <div className="white-card p-4 p-md-5 h-100">
                            <div
                                className="d-inline-flex align-items-center justify-content-center rounded-3 mb-4"
                                style={{ width: '48px', height: '48px', backgroundColor: '#fff0f1' }}
                            >
                                <i className="bi bi-search-heart fs-4 text-danger"></i>
                            </div>
                            <h5 className="fw-bold mb-3">Smart Blood Matching</h5>
                            <p className="text-muted small mb-0" style={{ lineHeight: '1.7' }}>
                                Our intelligent system instantly connects compatible donors with recipients across the entire Punjab network — all online.
                            </p>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="white-card p-4 p-md-5 h-100">
                            <div
                                className="d-inline-flex align-items-center justify-content-center rounded-3 mb-4"
                                style={{ width: '48px', height: '48px', backgroundColor: '#fff0f1' }}
                            >
                                <i className="bi bi-shield-check fs-4 text-danger"></i>
                            </div>
                            <h5 className="fw-bold mb-3">100% Verified</h5>
                            <p className="text-muted small mb-0" style={{ lineHeight: '1.7' }}>
                                Every donor profile is strictly vetted to ensure the highest safety standards for recipients.
                            </p>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="white-card p-4 p-md-5 h-100">
                            <div
                                className="d-inline-flex align-items-center justify-content-center rounded-3 mb-4"
                                style={{ width: '48px', height: '48px', backgroundColor: '#fff0f1' }}
                            >
                                <i className="bi bi-lightning-charge-fill fs-4 text-danger"></i>
                            </div>
                            <h5 className="fw-bold mb-3">Rapid Response</h5>
                            <p className="text-muted small mb-0" style={{ lineHeight: '1.7' }}>
                                In critical situations, our system broadcasts alerts to the nearest donors within seconds.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Moments of Hope Visual Gallery (Matching Old Project nib.pk inspired Showcase) */}
            <section className="bg-white py-5 border-top border-bottom">
                <div className="container py-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
                        <div>
                            <h6 className="text-danger fw-bold text-uppercase tracking-wider small mb-2">Our Impact</h6>
                            <h2 className="fw-bold display-5 m-0">Moments of <span className="text-danger">Hope</span></h2>
                        </div>
                        <div className="mt-3 mt-md-0">
                            <Link to="/stories" className="btn btn-outline-danger rounded-pill px-4 py-2 fw-semibold text-decoration-none">
                                View All Stories <i className="bi bi-arrow-right ms-1"></i>
                            </Link>
                        </div>
                    </div>

                    <div className="row g-4 mb-4">
                        <div className="col-lg-6">
                            <div className="position-relative overflow-hidden rounded-4 shadow-sm h-100" style={{ minHeight: '380px' }}>
                                <img
                                    src="/images/featured_blood_drive.png"
                                    className="w-100 h-100"
                                    alt="Blood Drive Event"
                                    style={{ objectFit: 'cover' }}
                                />
                                <div className="position-absolute bottom-0 start-0 p-4 text-white w-100" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.85))' }}>
                                    <span className="badge bg-danger mb-2 px-3 py-1 rounded-pill fw-semibold">FEATURED EVENT</span>
                                    <h3 className="fw-bold mb-1">LHR Medical Center Drive</h3>
                                    <p className="m-0 small text-white-50">Successful donation camp with 50+ units collected within 4 hours.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="rounded-4 overflow-hidden position-relative shadow-sm" style={{ height: '180px' }}>
                                        <img src="/images/volunteer_donor.png" className="w-100 h-100" alt="Volunteer Donor" style={{ objectFit: 'cover' }} />
                                        <div className="position-absolute bottom-0 start-0 p-2 text-white w-100 bg-dark bg-opacity-75">
                                            <p className="small fw-bold m-0 text-truncate">Hero of the Month: Ali Khan</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="rounded-4 overflow-hidden position-relative shadow-sm" style={{ height: '180px' }}>
                                        <img src="/images/medical_team.png" className="w-100 h-100" alt="Medical Team" style={{ objectFit: 'cover' }} />
                                        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-25">
                                            <i className="bi bi-play-circle-fill fs-2 text-white"></i>
                                        </div>
                                        <div className="position-absolute bottom-0 start-0 p-2 text-white w-100 bg-dark bg-opacity-75">
                                            <p className="small fw-bold m-0">Video: Safety Protocols</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12">
                                    <div className="rounded-4 overflow-hidden position-relative shadow-sm" style={{ height: '180px' }}>
                                        <img src="/images/happy_recipient.png" className="w-100 h-100" alt="Happy Recipient" style={{ objectFit: 'cover' }} />
                                        <div className="position-absolute bottom-0 start-0 p-3 text-white w-100" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.85))' }}>
                                            <h6 className="fw-bold m-0">Multan Civil Hospital Outreach</h6>
                                            <p className="small m-0 text-white-50">Expanding our lifesaver network in South Punjab.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4">
                        <div className="col-md-4">
                            <div className="rounded-4 overflow-hidden shadow-sm" style={{ height: '240px' }}>
                                <img src="/images/blood_donation_room.png" className="w-100 h-100" alt="Donation Room" style={{ objectFit: 'cover' }} />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div
                                className="rounded-4 shadow-sm h-100 d-flex flex-column justify-content-between p-4"
                                style={{ background: 'linear-gradient(135deg, #1D3557 0%, #2a4a73 100%)', color: 'white', minHeight: '240px' }}
                            >
                                <div>
                                    <span className="badge bg-danger rounded-pill px-3 py-1 mb-2 fw-bold" style={{ fontSize: '0.72rem', letterSpacing: '1px' }}>
                                        🩸 DID YOU KNOW?
                                    </span>
                                    <h5 className="fw-bold text-white mb-2" style={{ lineHeight: '1.3' }}>
                                        One donation can save up to <span className="text-danger">3 lives</span>
                                    </h5>
                                    <ul className="list-unstyled small mb-0" style={{ opacity: 0.85, lineHeight: '1.8' }}>
                                        <li><i className="bi bi-check-circle-fill text-success me-2"></i> Every 2 seconds someone needs blood</li>
                                        <li><i className="bi bi-check-circle-fill text-success me-2"></i> Blood cannot be manufactured</li>
                                        <li><i className="bi bi-check-circle-fill text-success me-2"></i> Only 3% of eligible donors donate</li>
                                    </ul>
                                </div>
                                <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top border-white border-opacity-10">
                                    <span className="small text-white-50">All Pakistan Network</span>
                                    <Link to="/register" className="btn btn-danger btn-sm rounded-pill px-3 fw-bold">
                                        Donate Now →
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="rounded-4 overflow-hidden shadow-sm" style={{ height: '240px' }}>
                                <img src="/images/medical_team_with_patient.png" className="w-100 h-100" alt="Medical Team with Patient" style={{ objectFit: 'cover' }} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stories of Hope & Real Impact Showcase */}
            {stories.length > 0 && (
                <section className="container py-5 mb-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
                        <div>
                            <h6 className="text-danger fw-bold text-uppercase tracking-wider small mb-2">Real Impact</h6>
                            <h2 className="fw-bold display-5 m-0">Stories of <span className="text-danger">Hope & Courage</span></h2>
                            <p className="text-muted small mt-1 mb-0">
                                Witness the real life-saving impact of ordinary individuals across Pakistan who choose to donate blood.
                            </p>
                        </div>
                        <div className="mt-3 mt-md-0">
                            <Link to="/stories" className="btn btn-outline-danger rounded-pill px-4 py-2 fw-semibold text-decoration-none">
                                View All Stories <i className="bi bi-arrow-right ms-1"></i>
                            </Link>
                        </div>
                    </div>

                    <div className="row g-4">
                        {stories.slice(0, 3).map((story) => (
                            <div key={story.id} className="col-md-4">
                                <div className="white-card overflow-hidden h-100 d-flex flex-column" style={{ borderRadius: '16px' }}>
                                    <div className="position-relative" style={{ height: '220px', backgroundColor: '#1b2a4a' }}>
                                        <img
                                            src={story.cover_url || '/images/featured_blood_drive.png'}
                                            alt={story.title}
                                            className="w-100 h-100"
                                            style={{ objectFit: 'cover' }}
                                        />
                                        {story.type === 'video' && (
                                            <div
                                                className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                                                style={{ background: 'rgba(0,0,0,0.35)' }}
                                            >
                                                <div
                                                    className="rounded-circle bg-danger text-white d-flex align-items-center justify-content-center shadow"
                                                    style={{ width: '54px', height: '54px', fontSize: '1.5rem' }}
                                                >
                                                    <i className="bi bi-play-fill ms-1"></i>
                                                </div>
                                            </div>
                                        )}
                                        <span
                                            className="position-absolute top-0 start-0 m-3 badge px-3 py-1 rounded-pill fw-semibold shadow-sm"
                                            style={{ backgroundColor: story.type === 'video' ? '#dc3545' : '#1D3557', fontSize: '0.75rem' }}
                                        >
                                            {story.category || (story.type === 'video' ? 'Vlog' : 'Impact Story')}
                                        </span>
                                    </div>

                                    <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                                        <div>
                                            <h5 className="fw-bold mb-2" style={{ color: '#1D3557', fontSize: '1.1rem' }}>
                                                {story.title}
                                            </h5>
                                            {story.meta && (
                                                <p className="small text-muted mb-2">
                                                    <i className="bi bi-clock me-1"></i> {story.meta}
                                                </p>
                                            )}
                                            {story.description && (
                                                <p className="small text-muted mb-0" style={{ lineHeight: '1.6' }}>
                                                    {story.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-3 pt-3 border-top">
                                            <Link to="/stories" className="small text-danger fw-bold text-decoration-none d-flex align-items-center gap-1">
                                                <span>{story.type === 'video' ? 'Watch Full Vlog' : 'Read Story'}</span>
                                                <i className="bi bi-chevron-right small"></i>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Emergency CTA Banner (Matching Old Project) */}
            <section className="container py-5 mb-5">
                <div
                    className="p-5 text-white position-relative overflow-hidden shadow-lg"
                    style={{
                        backgroundColor: '#1D3557',
                        borderRadius: '24px',
                        borderBottom: '5px solid #dc3545',
                    }}
                >
                    <div className="row align-items-center g-4">
                        <div className="col-lg-8">
                            <h2 className="display-5 fw-bold mb-3">
                                Facing an <span className="text-danger">Emergency</span>?
                            </h2>
                            <p className="lead opacity-90 mb-0" style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>
                                Don't panic. Our emergency search bypasses the typical queue to find you the most critical, eligible donors first.
                            </p>
                        </div>
                        <div className="col-lg-4 text-center text-lg-end">
                            <Link
                                to="/donors"
                                className="btn btn-danger btn-lg rounded-pill px-4 py-3 fw-bold shadow-lg d-inline-flex align-items-center gap-2"
                                style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                            >
                                <i className="bi bi-search-heart fs-5"></i> Search Emergency Donors
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
