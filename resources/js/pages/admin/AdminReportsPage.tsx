import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface ReportCardProps {
    title: string;
    description: string;
    icon: string;
    iconBg: string;
    iconColor: string;
    type: 'donors' | 'recipients' | 'requests' | 'donations';
}

const ReportCard: React.FC<ReportCardProps> = ({ title, description, icon, iconBg, iconColor, type }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleDownload = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        params.append('type', type);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        window.location.href = `/api/v1/admin/reports/download?${params.toString()}`;
    };

    return (
        <div className="col-md-6">
            <div className="card h-100 border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                <div className="d-flex align-items-start gap-3 mb-4">
                    <div
                        className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                        style={{ width: '48px', height: '48px', backgroundColor: iconBg, color: iconColor }}
                    >
                        <i className={`bi ${icon} fs-4`}></i>
                    </div>
                    <div>
                        <h5 className="fw-bold mb-1" style={{ color: '#1D3557' }}>{title}</h5>
                        <p className="text-muted small mb-0" style={{ lineHeight: '1.45' }}>
                            {description}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleDownload} className="mt-auto">
                    <div className="row g-2 align-items-end">
                        <div className="col">
                            <label className="form-label small text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: 600 }}>From</label>
                            <input
                                type="date"
                                className="form-control form-control-sm rounded-3"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                        <div className="col">
                            <label className="form-label small text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: 600 }}>To</label>
                            <input
                                type="date"
                                className="form-control form-control-sm rounded-3"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                        <div className="col-auto">
                            <button
                                type="submit"
                                className="btn btn-danger rounded-3 d-flex align-items-center justify-content-center"
                                style={{ width: '38px', height: '34px', backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                title="Download Report"
                            >
                                <i className="bi bi-download"></i>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const AdminReportsPage: React.FC = () => {
    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-file-earmark-bar-graph-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Generate Reports</h2>
                        </div>
                        <p className="text-muted small mb-0">
                            Download system data as CSV reports for analysis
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

                {/* 2x2 Grid of Report Cards matching Screenshot 1/7 */}
                <div className="row g-4">
                    <ReportCard
                        title="Donors Report"
                        description="Export all registered donor profiles with contact details, blood groups, and donation dates."
                        icon="bi-people-fill"
                        iconBg="#fee2e2"
                        iconColor="#dc2626"
                        type="donors"
                    />

                    <ReportCard
                        title="Recipients Report"
                        description="Export all registered recipients with hospital info and blood requirements."
                        icon="bi-person-heart"
                        iconBg="#e0f2fe"
                        iconColor="#0284c7"
                        type="recipients"
                    />

                    <ReportCard
                        title="Blood Requests Report"
                        description="Export all blood requests with patient details, urgency levels, and current status."
                        icon="bi-clipboard2-pulse-fill"
                        iconBg="#fef3c7"
                        iconColor="#d97706"
                        type="requests"
                    />

                    <ReportCard
                        title="Donations Report"
                        description="Export complete donation history with donor names, blood groups, and units donated."
                        icon="bi-heart-fill"
                        iconBg="#d1fae5"
                        iconColor="#059669"
                        type="donations"
                    />
                </div>
            </div>
        </div>
    );
};
