import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isNavOpen, setIsNavOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleBrandClick = (e: React.MouseEvent) => {
        closeNav();
        if (window.location.pathname === '/') {
            e.preventDefault();
            window.location.reload();
        }
    };

    const toggleNav = () => setIsNavOpen(!isNavOpen);
    const closeNav = () => {
        setIsNavOpen(false);
        setIsDropdownOpen(false);
    };

    const formatRoleTitle = (role?: string) => {
        if (!role) return '';
        if (role === 'admin') return 'Admin';
        if (role === 'donor') return 'Donor';
        if (role === 'recipient') return 'Recipient';
        return role;
    };

    return (
        <nav className="navbar navbar-expand-lg sticky-top site-navbar py-3">
            <div className="container">
                <Link className="navbar-brand fs-4" to="/" onClick={handleBrandClick}>
                    <i className="bi bi-droplet-fill text-danger me-1"></i> BloodConnect
                </Link>

                <button
                    className="navbar-toggler border-0"
                    type="button"
                    onClick={toggleNav}
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className={`collapse navbar-collapse ${isNavOpen ? 'show' : ''}`} id="navbarNav">
                    <ul className="navbar-nav ms-auto align-items-lg-center">
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                to="/"
                                end
                                onClick={handleBrandClick}
                            >
                                Home
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                to="/donors"
                                onClick={closeNav}
                            >
                                Find Donors
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                to="/stories"
                                onClick={closeNav}
                            >
                                Stories
                            </NavLink>
                        </li>

                        {user ? (
                            <>
                                {user.role === 'admin' ? (
                                    <li className="nav-item ms-lg-2">
                                        <NavLink
                                            className="admin-badge-link"
                                            to="/admin/overview"
                                            onClick={closeNav}
                                        >
                                            <i className="bi bi-shield-fill text-danger"></i> Admin Panel
                                        </NavLink>
                                    </li>
                                ) : (
                                    <li className="nav-item">
                                        <NavLink
                                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                            to="/requests/create"
                                            onClick={closeNav}
                                        >
                                            Blood Requests
                                        </NavLink>
                                    </li>
                                )}

                                {/* Notification Bell */}
                                {user.role === 'donor' && (
                                    <li className="nav-item ms-lg-2 me-lg-2">
                                        <Link
                                            className="position-relative d-inline-flex align-items-center text-dark text-decoration-none px-2 py-1"
                                            to="/dashboard"
                                            onClick={closeNav}
                                            title="Blood Request Alerts"
                                        >
                                            <i className="bi bi-bell-fill fs-5 text-danger"></i>
                                            {(user.unread_alerts_count ?? 0) > 0 && (
                                                <span
                                                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                                                    style={{ fontSize: '0.65rem' }}
                                                >
                                                    {user.unread_alerts_count}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                )}

                                {/* User Dropdown */}
                                <li className="nav-item dropdown ms-lg-2 position-relative">
                                    <button
                                        className="btn-user-pill"
                                        type="button"
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    >
                                        <i className="bi bi-person-circle"></i>
                                        <span>
                                            {(() => {
                                                const title = formatRoleTitle(user.role);
                                                return user.name.includes(`(${title})`)
                                                    ? user.name
                                                    : `${user.name} (${title})`;
                                            })()}
                                        </span>
                                        <i className="bi bi-caret-down-fill small"></i>
                                    </button>

                                    <ul
                                        className={`dropdown-menu dropdown-menu-end border-0 shadow rounded-3 ${
                                            isDropdownOpen ? 'show' : ''
                                        }`}
                                        style={{ position: 'absolute', right: 0, minWidth: '220px' }}
                                    >
                                        {user.role !== 'admin' && (<>
                                        <li>
                                            <Link
                                                className="dropdown-item py-2"
                                                to="/dashboard"
                                                onClick={closeNav}
                                            >
                                                <i className="bi bi-grid-1x2-fill me-2 text-danger"></i> Dashboard
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                className="dropdown-item py-2"
                                                to="/profile"
                                                onClick={closeNav}
                                            >
                                                <i className="bi bi-person-gear me-2 text-danger"></i> Profile Settings
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                className="dropdown-item py-2"
                                                to="/donations/history"
                                                onClick={closeNav}
                                            >
                                                <i className="bi bi-clock-history me-2 text-danger"></i>
                                                Donation History
                                            </Link>
                                        </li>
                                                                                    <li>
                                                <Link
                                                    className="dropdown-item py-2"
                                                    to="/requests/create"
                                                    onClick={closeNav}
                                                >
                                                    <i className="bi bi-plus-circle-fill me-2 text-danger"></i> Post Request
                                                </Link>
                                            </li>
                                        <li><hr className="dropdown-divider my-1" /></li>
                                        </>)}
                                        <li>
                                            <button
                                                type="button"
                                                className="dropdown-item text-danger py-2"
                                                onClick={() => {
                                                    closeNav();
                                                    handleLogout();
                                                }}
                                            >
                                                <i className="bi bi-box-arrow-right me-2"></i> Logout
                                            </button>
                                        </li>
                                    </ul>
                                </li>
                            </>
                        ) : (
                            <div className="d-flex align-items-center gap-2 ms-lg-3 mt-3 mt-lg-0">
                                <Link
                                    className="btn-outline-pill"
                                    to="/login"
                                    onClick={closeNav}
                                >
                                    Login
                                </Link>
                                <Link
                                    className="btn-red-pill"
                                    to="/register"
                                    onClick={closeNav}
                                >
                                    Join Network
                                </Link>
                            </div>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};
