import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    BarController,
    LineController,
} from 'chart.js';
import { api } from '../../api/client';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    BarController,
    LineController
);

export const AdminOverviewPage: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const lineCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const barChartInstance = useRef<ChartJS | null>(null);
    const lineChartInstance = useRef<ChartJS | null>(null);

    useEffect(() => {
        api.get('/api/v1/admin/overview')
            .then((res) => setData(res))
            .catch((err) => console.error('Failed to load admin overview:', err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!data) return;

        // 1. Blood Group Bar Chart (Multi-color bars matching screenshot 5)
        if (barCanvasRef.current) {
            if (barChartInstance.current) {
                barChartInstance.current.destroy();
            }

            const barColors = ['#E63946', '#1D3557', '#F4A261', '#2A9D8F', '#9D4EDD', '#4895EF', '#F72585', '#E76F51'];

            barChartInstance.current = new ChartJS(barCanvasRef.current, {
                type: 'bar',
                data: {
                    labels: data.charts.blood_groups.labels,
                    datasets: [
                        {
                            label: 'Users',
                            data: data.charts.blood_groups.data,
                            backgroundColor: barColors.slice(0, data.charts.blood_groups.labels.length),
                            borderRadius: 6,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1 },
                        },
                    },
                },
            });
        }

        // 2. Monthly Activity Line Chart (Matching screenshot 5)
        if (lineCanvasRef.current) {
            if (lineChartInstance.current) {
                lineChartInstance.current.destroy();
            }

            lineChartInstance.current = new ChartJS(lineCanvasRef.current, {
                type: 'line',
                data: {
                    labels: data.charts.monthly_trends.labels,
                    datasets: [
                        {
                            label: 'Donations',
                            data: data.charts.monthly_trends.donations,
                            borderColor: '#2A9D8F',
                            backgroundColor: '#2A9D8F',
                            tension: 0.3,
                            pointRadius: 4,
                        },
                        {
                            label: 'Requests',
                            data: data.charts.monthly_trends.requests,
                            borderColor: '#E63946',
                            backgroundColor: '#E63946',
                            tension: 0.3,
                            pointRadius: 4,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1 },
                        },
                    },
                },
            });
        }

        return () => {
            if (barChartInstance.current) barChartInstance.current.destroy();
            if (lineChartInstance.current) lineChartInstance.current.destroy();
        };
    }, [data]);

    const fulfillmentRate = data
        ? Math.round((data.kpis.fulfilled_requests / Math.max(1, data.kpis.fulfilled_requests + data.kpis.pending_requests)) * 100)
        : 25;

    return (
        <div className="container py-5 flex-grow-1">
            {/* Header: navigation lives in the Quick Navigation cards below */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold m-0 d-flex align-items-center">
                        <i className="bi bi-shield-fill text-danger me-2"></i> Admin Dashboard
                    </h2>
                    <p className="text-muted small m-0">System overview, content management, and analytics</p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading overview...</span>
                    </div>
                </div>
            ) : (
                <>
                    {/* Top 4 KPI Cards (Matching Screenshot 5) */}
                    <div className="row g-3 mb-3">
                        <div className="col-md-3">
                            <div className="white-card p-4 text-start" style={{ borderBottom: '3px solid #dc3545' }}>
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.75rem' }}>
                                    DONORS
                                </span>
                                <h1 className="fw-bold text-danger my-1">{data.kpis.total_donors}</h1>
                                <Link to="/admin/users?role=donor" className="small text-danger text-decoration-none fw-bold">
                                    View All →
                                </Link>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="white-card p-4 text-start" style={{ borderBottom: '3px solid #1D3557' }}>
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.75rem' }}>
                                    RECIPIENTS
                                </span>
                                <h1 className="fw-bold text-primary my-1">{data.kpis.total_recipients}</h1>
                                <Link to="/admin/users?role=recipient" className="small text-primary text-decoration-none fw-bold">
                                    View All →
                                </Link>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="white-card p-4 text-start" style={{ borderBottom: '3px solid #ffc107' }}>
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.75rem' }}>
                                    PENDING
                                </span>
                                <h1 className="fw-bold text-warning my-1">{data.kpis.pending_requests}</h1>
                                <Link to="/admin/requests?status=Pending" className="small text-warning text-decoration-none fw-bold">
                                    View All →
                                </Link>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="white-card p-4 text-start" style={{ borderBottom: '3px solid #198754' }}>
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.75rem' }}>
                                    DONATIONS
                                </span>
                                <h1 className="fw-bold text-success my-1">{data.kpis.total_donations}</h1>
                                <Link to="/admin/donations" className="small text-success text-decoration-none fw-bold">
                                    View All →
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Sub-KPI Row (3 Cards) */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="white-card p-3 text-start">
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.7rem' }}>
                                    REQUESTS
                                </span>
                                <h3 className="fw-bold my-1">{data.kpis.pending_requests + data.kpis.fulfilled_requests}</h3>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="white-card p-3 text-start">
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.7rem' }}>
                                    FULFILLED
                                </span>
                                <h3 className="fw-bold text-success my-1">{data.kpis.fulfilled_requests}</h3>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="white-card p-3 text-start">
                                <span className="small text-muted fw-bold text-uppercase d-block" style={{ fontSize: '0.7rem' }}>
                                    RATE
                                </span>
                                <h3 className="fw-bold text-danger my-1">{fulfillmentRate}%</h3>
                            </div>
                        </div>
                    </div>

                    {/* Charts Row */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-6">
                            <div className="white-card p-4 h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="fw-bold m-0 d-flex align-items-center">
                                        <i className="bi bi-bar-chart-fill text-danger me-2"></i> Blood Group Distribution
                                    </h6>
                                    <span className="badge bg-danger-subtle text-danger small">Users by Blood Type</span>
                                </div>
                                <div style={{ height: '260px' }}>
                                    <canvas ref={barCanvasRef}></canvas>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="white-card p-4 h-100">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="fw-bold m-0 d-flex align-items-center">
                                        <i className="bi bi-graph-up text-danger me-2"></i> Monthly Activity
                                    </h6>
                                    <span className="badge bg-danger-subtle text-danger small">Last 12 Months</span>
                                </div>
                                <div style={{ height: '260px' }}>
                                    <canvas ref={lineCanvasRef}></canvas>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Navigation Cards Row */}
                    <div className="row g-3 mb-4">
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/users" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-people-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Users</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/requests" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-clipboard2-pulse-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Requests</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/donations" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-heart-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Donations</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/stories" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-camera-reels-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Stories & Vlogs</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/settings" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-sliders text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Website Content</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/admin/reports" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-file-earmark-spreadsheet-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Reports</span>
                            </Link>
                        </div>
                        <div className="col-6 col-md-4 col-lg-2">
                            <Link to="/inbox" className="white-card p-3 text-center text-decoration-none d-block h-100">
                                <i className="bi bi-inbox-fill text-danger fs-3 mb-1 d-block"></i>
                                <span className="small fw-bold text-dark">Local Mailbox</span>
                            </Link>
                        </div>
                    </div>

                    {/* Bottom 3 Lists Row (Matching Screenshot 5) */}
                    <div className="row g-4">
                        {/* Recent Registrations */}
                        <div className="col-lg-4">
                            <div className="white-card p-4 h-100">
                                <h6 className="fw-bold mb-3 d-flex align-items-center">
                                    <i className="bi bi-person-fill text-danger me-2"></i> Recent Registrations
                                </h6>
                                <div className="d-flex flex-column gap-3">
                                    {data.recent_donations?.slice(0, 5).map((d: any) => (
                                        <div key={d.id} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="avatar-initials-red" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
                                                    {d.donor?.name?.slice(0, 2).toUpperCase() || 'US'}
                                                </div>
                                                <div>
                                                    <div className="small fw-bold text-dark">{d.donor?.name || 'Volunteer'}</div>
                                                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>donor • recently</span>
                                                </div>
                                            </div>
                                            <i className="bi bi-chevron-right text-muted small"></i>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Requests */}
                        <div className="col-lg-4">
                            <div className="white-card p-4 h-100">
                                <h6 className="fw-bold mb-3 d-flex align-items-center">
                                    <i className="bi bi-clipboard2-pulse text-danger me-2"></i> Recent Requests
                                </h6>
                                <div className="d-flex flex-column gap-3">
                                    {data.recent_requests?.slice(0, 5).map((r: any) => (
                                        <div key={r.id} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="badge-blood-pill py-0 px-2" style={{ fontSize: '0.75rem' }}>
                                                    {r.blood_group}
                                                </span>
                                                <div>
                                                    <div className="small fw-bold text-dark">{r.patient_name}</div>
                                                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>{r.status} • recently</span>
                                                </div>
                                            </div>
                                            <i className="bi bi-chevron-right text-muted small"></i>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Donations */}
                        <div className="col-lg-4">
                            <div className="white-card p-4 h-100">
                                <h6 className="fw-bold mb-3 d-flex align-items-center">
                                    <i className="bi bi-heart-fill text-danger me-2"></i> Recent Donations
                                </h6>
                                <div className="d-flex flex-column gap-3">
                                    {data.recent_donations?.slice(0, 5).map((d: any) => (
                                        <div key={d.id} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="badge bg-success-subtle text-success py-0 px-2 rounded-pill" style={{ fontSize: '0.75rem' }}>
                                                    {d.blood_group}
                                                </span>
                                                <div>
                                                    <div className="small fw-bold text-dark">{d.donor?.name || 'Volunteer'}</div>
                                                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>{d.units} unit(s) • {d.donation_date}</span>
                                                </div>
                                            </div>
                                            <i className="bi bi-chevron-right text-muted small"></i>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
