import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { DonorDashboard } from './DonorDashboard';
import { RecipientDashboard } from './RecipientDashboard';

export const DashboardRouter: React.FC = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const loadDashboard = async () => {
        try {
            const res = await api.get('/api/v1/dashboard');
            setDashboardData(res);
        } catch (err) {
            console.error('Error fetching dashboard payload:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    if (user?.role === 'admin') {
        return <Navigate to="/admin/overview" replace />;
    }

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center flex-grow-1 py-5">
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading dashboard...</span>
                </div>
            </div>
        );
    }

    if (dashboardData?.role === 'recipient') {
        return <RecipientDashboard initialData={dashboardData.data} onRefresh={loadDashboard} />;
    }

    return <DonorDashboard initialData={dashboardData?.data} onRefresh={loadDashboard} />;
};
