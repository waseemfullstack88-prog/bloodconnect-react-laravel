import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { BloodGroup, User, UserRole } from '../../types';
import { PAKISTAN_CITIES } from '../../constants/cities';

export const AdminUsersPage: React.FC = () => {
    const { user: currentUser } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [selectedRole, setSelectedRole] = useState<string>(
        ['donor', 'recipient', 'admin'].includes(searchParams.get('role') || '') ? (searchParams.get('role') as string) : 'all'
    );
    const [selectedGroup, setSelectedGroup] = useState<string>('all');
    const [selectedCity, setSelectedCity] = useState('');
    const [filterTrigger, setFilterTrigger] = useState(0);

    // View Profile modal state
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [viewingUserDetails, setViewingUserDetails] = useState<User | null>(null);
    const [loadingProfile, setLoadingProfile] = useState(false);

    // Edit modal state
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [editFormData, setEditFormData] = useState({
        name: '',
        email: '',
        phone: '',
        whatsapp_number: '',
        city: '',
        blood_group: 'A+' as BloodGroup,
        role: 'donor' as UserRole,
        is_active: true,
    });
    const [savingEdit, setSavingEdit] = useState(false);

    // Delete modal state
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

    const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search.trim()) params.append('search', search.trim());
            if (selectedRole !== 'all') params.append('role', selectedRole);
            if (selectedGroup !== 'all') params.append('blood_group', selectedGroup);
            if (selectedCity.trim()) params.append('city', selectedCity.trim());

            const res = await api.get<{ users: { data: User[] } }>(`/api/v1/admin/users?${params.toString()}`);
            setUsers(res.users.data);
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to load users.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [filterTrigger, selectedRole, selectedGroup]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFilterTrigger((prev) => prev + 1);
    };

    const getInitials = (name?: string) => {
        if (!name) return '??';
        const clean = name.trim().replace(/[^a-zA-Z]/g, '');
        return clean.length >= 2 ? clean.substring(0, 2).toUpperCase() : (clean[0] || '?').toUpperCase();
    };

    const formatDate = (dateString?: string | null) => {
        if (!dateString) return '—';
        const d = new Date(dateString);
        if (isNaN(d.getTime())) return dateString;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const formatWhatsAppLink = (number?: string) => {
        if (!number) return null;
        const clean = number.replace(/[^0-9]/g, '');
        const intl = clean.startsWith('0') ? '92' + clean.substring(1) : clean;
        return `https://wa.me/${intl}`;
    };

    const handleOpenViewProfile = async (u: User | number) => {
        const userId = typeof u === 'number' ? u : u.id;
        if (typeof u !== 'number') {
            setViewingUser(u);
        }
        setLoadingProfile(true);
        try {
            const res = await api.get<{ user: User }>(`/api/v1/admin/users/${userId}`);
            setViewingUserDetails(res.user);
            setViewingUser(res.user);
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to load user profile details.' });
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleCloseViewProfile = () => {
        setViewingUser(null);
        setViewingUserDetails(null);
        if (searchParams.get('view')) {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('view');
            setSearchParams(newParams);
        }
    };

    const handleTransitionToEdit = (u: User) => {
        handleCloseViewProfile();
        handleOpenEdit(u);
    };

    // Auto-open profile if ?view=ID in URL
    const viewParam = searchParams.get('view');
    useEffect(() => {
        if (viewParam) {
            const id = parseInt(viewParam, 10);
            if (!isNaN(id)) {
                handleOpenViewProfile(id);
            }
        }
    }, [viewParam]);

    const handleOpenEdit = (user: User) => {
        setEditingUser(user);
        setEditFormData({
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            whatsapp_number: user.whatsapp_number || '',
            city: user.city || 'Lahore',
            blood_group: user.blood_group,
            role: user.role,
            is_active: user.is_active ?? true,
        });
    };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        setSavingEdit(true);
        try {
            await api.put(`/api/v1/admin/users/${editingUser.id}`, editFormData);
            setAlertMessage({ type: 'success', text: `User ${editFormData.name} updated successfully.` });
            setEditingUser(null);
            fetchUsers();
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to update user.' });
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!userToDelete) return;

        if (userToDelete.id === currentUser?.id) {
            setAlertMessage({ type: 'danger', text: 'You cannot delete your own administrative account.' });
            setUserToDelete(null);
            return;
        }

        setDeleting(true);
        try {
            const res = await api.delete(`/api/v1/admin/users/${userToDelete.id}`);
            setAlertMessage({ type: 'success', text: res.message || 'User deleted successfully.' });
            setUserToDelete(null);
            fetchUsers();
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to delete user.' });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                {/* Header matching Screenshot 4 */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-people-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Manage Users</h2>
                        </div>
                        <p className="text-muted small mb-0">
                            View, search, edit, and delete system users
                        </p>
                    </div>
                    <Link
                        to="/admin/overview"
                        className="btn btn-outline-secondary rounded-pill px-4 fw-semibold text-decoration-none shadow-sm"
                        style={{ borderColor: '#ced4da', color: '#495057', backgroundColor: '#ffffff' }}
                    >
                        ← Back to Dashboard
                    </Link>
                </div>

                {alertMessage && (
                    <div className={`alert alert-${alertMessage.type} alert-dismissible fade show py-2 mb-4 rounded-3`} role="alert">
                        <span className="small">{alertMessage.text}</span>
                        <button type="button" className="btn-close" onClick={() => setAlertMessage(null)}></button>
                    </div>
                )}

                {/* Role tabs: show only the selected role */}
                <div className="d-flex flex-wrap gap-2 mb-3">
                    {[
                        { value: 'all', label: 'All Users', icon: 'bi-people' },
                        { value: 'donor', label: 'Donors Only', icon: 'bi-droplet-fill' },
                        { value: 'recipient', label: 'Recipients Only', icon: 'bi-person-heart' },
                        { value: 'admin', label: 'Admins', icon: 'bi-shield-lock' },
                    ].map((t) => (
                        <button
                            key={t.value}
                            type="button"
                            className={`btn rounded-pill px-4 fw-semibold ${selectedRole === t.value ? 'btn-danger' : 'btn-outline-secondary'}`}
                            onClick={() => setSelectedRole(t.value)}
                        >
                            <i className={`bi ${t.icon} me-1`}></i> {t.label}
                        </button>
                    ))}
                </div>
                {/* Filter Card */}
                <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    <form onSubmit={handleSearchSubmit} className="row g-3 align-items-end">
                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-dark mb-1">Search</label>
                            <input
                                type="text"
                                className="form-control rounded-3 py-2"
                                placeholder="Name, email, CNIC..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-2">
                            <label className="form-label small fw-bold text-dark mb-1">Role</label>
                            <select
                                className="form-select rounded-3 py-2"
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                            >
                                <option value="all">All Roles</option>
                                <option value="donor">Donor</option>
                                <option value="recipient">Recipient</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <div className="col-md-2">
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

                        <div className="col-md-3">
                            <label className="form-label small fw-bold text-dark mb-1">City</label>
                            <input
                                type="text"
                                className="form-control rounded-3 py-2"
                                placeholder="City..."
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                            />
                        </div>

                        <div className="col-auto">
                            <button
                                type="submit"
                                className="btn btn-danger rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2 shadow-sm"
                                style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                            >
                                <i className="bi bi-search"></i> Search
                            </button>
                        </div>
                    </form>
                </div>

                {/* Users Table Card */}
                <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px', background: '#ffffff' }}>
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-danger" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted mb-0">No users found matching your search criteria.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0 table-hover">
                                <thead>
                                    <tr className="text-muted small" style={{ borderBottom: '2px solid #edf2f7', fontSize: '0.78rem', letterSpacing: '0.5px' }}>
                                        <th className="fw-bold py-3">USER</th>
                                        <th className="fw-bold py-3 text-center">ROLE</th>
                                        <th className="fw-bold py-3 text-center">BLOOD</th>
                                        <th className="fw-bold py-3">CITY</th>
                                        <th className="fw-bold py-3">PHONE</th>
                                        <th className="fw-bold py-3">REGISTERED</th>
                                        <th className="fw-bold py-3 text-center">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => {
                                        const isCurrentUser = user.id === currentUser?.id;
                                        return (
                                            <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td>
                                                    <div
                                                        className="d-flex align-items-center gap-2"
                                                        style={{ cursor: 'pointer' }}
                                                        onClick={() => handleOpenViewProfile(user)}
                                                        title="Click to view full profile"
                                                    >
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                                                            style={{
                                                                width: '34px',
                                                                height: '34px',
                                                                backgroundColor: user.role === 'recipient' ? '#0d6efd' : user.role === 'admin' ? '#212529' : '#dc3545',
                                                                fontSize: '0.78rem',
                                                            }}
                                                        >
                                                            {getInitials(user.name)}
                                                        </div>
                                                        <div>
                                                            <div className="fw-bold" style={{ color: '#1D3557', fontSize: '0.9rem' }}>
                                                                {user.name} {user.role === 'admin' ? '(Admin)' : ''}
                                                            </div>
                                                            <div className="text-muted small" style={{ fontSize: '0.78rem' }}>
                                                                {user.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center">
                                                    {user.role === 'recipient' ? (
                                                        <span className="badge rounded-pill text-white px-3 py-1 fw-semibold" style={{ backgroundColor: '#0d6efd', fontSize: '0.78rem' }}>
                                                            Recipient
                                                        </span>
                                                    ) : user.role === 'admin' ? (
                                                        <span className="badge rounded-pill text-white px-3 py-1 fw-semibold" style={{ backgroundColor: '#212529', fontSize: '0.78rem' }}>
                                                            Admin
                                                        </span>
                                                    ) : (
                                                        <span className="badge rounded-pill text-white px-3 py-1 fw-semibold" style={{ backgroundColor: '#198754', fontSize: '0.78rem' }}>
                                                            Donor
                                                        </span>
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
                                                        {user.blood_group}
                                                    </span>
                                                </td>
                                                <td className="small fw-semibold" style={{ color: '#495057', fontSize: '0.85rem' }}>
                                                    {user.city}
                                                </td>
                                                <td className="small" style={{ color: '#495057', fontSize: '0.85rem' }}>
                                                    {user.phone || '—'}
                                                </td>
                                                <td className="text-muted small" style={{ fontSize: '0.82rem' }}>
                                                    {formatDate(user.created_at)}
                                                </td>
                                                <td className="text-center">
                                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-info rounded-circle d-flex align-items-center justify-content-center"
                                                            style={{ width: '32px', height: '32px' }}
                                                            onClick={() => handleOpenViewProfile(user)}
                                                            title="View Full Profile"
                                                        >
                                                            <i className="bi bi-eye" style={{ fontSize: '0.85rem' }}></i>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary rounded-circle d-flex align-items-center justify-content-center"
                                                            style={{ width: '32px', height: '32px' }}
                                                            onClick={() => handleOpenEdit(user)}
                                                            title="Edit User"
                                                        >
                                                            <i className="bi bi-pencil" style={{ fontSize: '0.85rem' }}></i>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger rounded-circle d-flex align-items-center justify-content-center"
                                                            style={{ width: '32px', height: '32px' }}
                                                            onClick={() => setUserToDelete(user)}
                                                            disabled={isCurrentUser}
                                                            title={isCurrentUser ? 'Cannot delete current admin' : 'Delete User'}
                                                        >
                                                            <i className="bi bi-trash" style={{ fontSize: '0.85rem' }}></i>
                                                        </button>
                                                    </div>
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

            {/* Edit User Modal */}
            {editingUser && (
                <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold" style={{ color: '#1D3557' }}>
                                    Edit User: {editingUser.name}
                                </h5>
                                <button type="button" className="btn-close" onClick={() => setEditingUser(null)}></button>
                            </div>
                            <form onSubmit={handleSaveEdit}>
                                <div className="modal-body py-4">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Full Name</label>
                                        <input
                                            type="text"
                                            className="form-control rounded-3"
                                            value={editFormData.name}
                                            onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Email Address</label>
                                        <input
                                            type="email"
                                            className="form-control rounded-3"
                                            value={editFormData.email}
                                            onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="row g-2 mb-3">
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Role</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={editFormData.role}
                                                onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value as UserRole })}
                                            >
                                                <option value="donor">Donor</option>
                                                <option value="recipient">Recipient</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Blood Group</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={editFormData.blood_group}
                                                onChange={(e) => setEditFormData({ ...editFormData, blood_group: e.target.value as BloodGroup })}
                                            >
                                                {bloodGroups.map((g) => (
                                                    <option key={g} value={g}>{g}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="row g-2 mb-3">
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">Phone</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={editFormData.phone}
                                                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label small fw-bold text-dark">City</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={editFormData.city}
                                                onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                                            >
                                                {!PAKISTAN_CITIES.includes(editFormData.city) && editFormData.city && editFormData.city !== '__other__' && (
                                                    <option value={editFormData.city}>{editFormData.city}</option>
                                                )}
                                                {PAKISTAN_CITIES.map((c) => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                                <option value="__other__">✍️ Other (Write city)...</option>
                                            </select>
                                            {editFormData.city === '__other__' && (
                                                <input
                                                    type="text"
                                                    className="form-control rounded-3 form-control-sm mt-2"
                                                    placeholder="Enter city name..."
                                                    autoFocus
                                                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-check form-switch mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="isActiveSwitch"
                                            checked={editFormData.is_active}
                                            onChange={(e) => setEditFormData({ ...editFormData, is_active: e.target.checked })}
                                        />
                                        <label className="form-check-label small fw-bold" htmlFor="isActiveSwitch">
                                            Active Account (Allow sign in)
                                        </label>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary rounded-pill px-4"
                                        onClick={() => setEditingUser(null)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-danger rounded-pill px-4"
                                        style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                        disabled={savingEdit}
                                    >
                                        {savingEdit ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {userToDelete && (
                <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-danger">Delete User</h5>
                                <button type="button" className="btn-close" onClick={() => setUserToDelete(null)}></button>
                            </div>
                            <div className="modal-body py-4">
                                <p className="mb-0">
                                    Are you sure you want to delete user <strong>{userToDelete.name}</strong> ({userToDelete.email})?
                                    This action cannot be undone.
                                </p>
                            </div>
                            <div className="modal-footer border-0 pt-0">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary rounded-pill px-4"
                                    onClick={() => setUserToDelete(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger rounded-pill px-4"
                                    style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                                    onClick={handleDeleteUser}
                                    disabled={deleting}
                                >
                                    {deleting ? 'Deleting...' : 'Delete User'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Full User Profile Modal (Donors, Recipients, Admins) */}
            {viewingUser && (() => {
                const displayUser = viewingUserDetails || viewingUser;
                const donationsList = displayUser.donations || [];
                const bloodRequestsList = displayUser.blood_requests || displayUser.bloodRequests || [];
                const receivedList = displayUser.received_donations || displayUser.receivedDonations || [];

                return (
                    <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1055 }}>
                        <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                                {/* Modal Header */}
                                <div
                                    className="modal-header border-0 text-white p-4"
                                    style={{
                                        background: displayUser.role === 'recipient'
                                            ? 'linear-gradient(135deg, #1D3557 0%, #0d6efd 100%)'
                                            : displayUser.role === 'admin'
                                            ? 'linear-gradient(135deg, #111827 0%, #374151 100%)'
                                            : 'linear-gradient(135deg, #1D3557 0%, #dc3545 100%)',
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-3 w-100">
                                        <div
                                            className="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm flex-shrink-0"
                                            style={{
                                                width: '56px',
                                                height: '56px',
                                                backgroundColor: '#ffffff',
                                                color: displayUser.role === 'recipient' ? '#0d6efd' : displayUser.role === 'admin' ? '#212529' : '#dc3545',
                                                fontSize: '1.3rem',
                                            }}
                                        >
                                            {getInitials(displayUser.name)}
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                                <h4 className="fw-bold mb-0 text-white">{displayUser.name}</h4>
                                                {displayUser.role === 'recipient' ? (
                                                    <span className="badge rounded-pill bg-light text-primary fw-bold px-3 py-1">
                                                        <i className="bi bi-person-fill me-1"></i>Recipient
                                                    </span>
                                                ) : displayUser.role === 'admin' ? (
                                                    <span className="badge rounded-pill bg-light text-dark fw-bold px-3 py-1">
                                                        <i className="bi bi-shield-lock-fill me-1"></i>Admin
                                                    </span>
                                                ) : (
                                                    <span className="badge rounded-pill bg-light text-danger fw-bold px-3 py-1">
                                                        <i className="bi bi-heart-pulse-fill me-1"></i>Donor
                                                    </span>
                                                )}
                                                <span className="badge rounded-pill bg-white text-danger fw-bold px-3 py-1 shadow-sm">
                                                    {displayUser.blood_group}
                                                </span>
                                                {displayUser.is_active !== false ? (
                                                    <span className="badge rounded-pill bg-success text-white px-2 py-1">
                                                        <i className="bi bi-check-circle-fill me-1"></i>Active
                                                    </span>
                                                ) : (
                                                    <span className="badge rounded-pill bg-danger text-white px-2 py-1">
                                                        <i className="bi bi-slash-circle me-1"></i>Inactive
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-white-50 small">
                                                <i className="bi bi-envelope me-1"></i>{displayUser.email}
                                                <span className="mx-2">•</span>
                                                <i className="bi bi-geo-alt me-1"></i>{displayUser.city || 'Pakistan'}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close btn-close-white"
                                            onClick={handleCloseViewProfile}
                                            aria-label="Close"
                                        ></button>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="modal-body p-4" style={{ backgroundColor: '#f8fafc' }}>
                                    {loadingProfile && !viewingUserDetails ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-danger" role="status">
                                                <span className="visually-hidden">Loading profile...</span>
                                            </div>
                                            <p className="text-muted small mt-2">Loading detailed user profile...</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Quick Stats Grid */}
                                            <div className="row g-3 mb-4">
                                                {displayUser.role === 'donor' && (
                                                    <>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-danger fs-4 mb-1"><i className="bi bi-heart-fill"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">{displayUser.donations_count ?? donationsList.length}</div>
                                                                <div className="text-muted small">Total Donations</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-danger fs-4 mb-1"><i className="bi bi-droplet-fill"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">{displayUser.total_units_donated ?? donationsList.length} Units</div>
                                                                <div className="text-muted small">Units Donated</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-success fs-4 mb-1"><i className="bi bi-people-fill"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">{(displayUser.total_units_donated ?? donationsList.length) * 3}</div>
                                                                <div className="text-muted small">Lives Impacted</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-primary fs-4 mb-1"><i className="bi bi-calendar-check"></i></div>
                                                                <div className="fw-bold fs-6 text-dark text-truncate">
                                                                    {displayUser.last_donation_date ? formatDate(displayUser.last_donation_date) : 'Never'}
                                                                </div>
                                                                <div className="text-muted small">Last Donation</div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}

                                                {displayUser.role === 'recipient' && (
                                                    <>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-primary fs-4 mb-1"><i className="bi bi-megaphone-fill"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">{displayUser.blood_requests_count ?? bloodRequestsList.length}</div>
                                                                <div className="text-muted small">Requests Posted</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-success fs-4 mb-1"><i className="bi bi-droplet-half"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">{displayUser.received_donations_count ?? receivedList.length}</div>
                                                                <div className="text-muted small">Donations Received</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-danger fs-4 mb-1"><i className="bi bi-hospital"></i></div>
                                                                <div className="fw-bold fs-6 text-dark text-truncate" title={displayUser.hospital_name || 'Hospital'}>
                                                                    {displayUser.hospital_name || 'Not specified'}
                                                                </div>
                                                                <div className="text-muted small">Assigned Hospital</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-6 col-md-3">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-warning fs-4 mb-1"><i className="bi bi-heart-pulse"></i></div>
                                                                <div className="fw-bold fs-6 text-dark">
                                                                    {displayUser.willing_to_donate ? 'Yes (Backup)' : 'Recipient Only'}
                                                                </div>
                                                                <div className="text-muted small">Willing to Donate</div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}

                                                {displayUser.role === 'admin' && (
                                                    <>
                                                        <div className="col-md-4">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-dark fs-4 mb-1"><i className="bi bi-shield-check"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">Super Admin</div>
                                                                <div className="text-muted small">Access Level</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-primary fs-4 mb-1"><i className="bi bi-key-fill"></i></div>
                                                                <div className="fw-bold fs-5 text-dark">Full Control</div>
                                                                <div className="text-muted small">System Privileges</div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <div className="card border-0 shadow-sm p-3 text-center h-100 rounded-3" style={{ background: '#ffffff' }}>
                                                                <div className="text-success fs-4 mb-1"><i className="bi bi-calendar-check"></i></div>
                                                                <div className="fw-bold fs-6 text-dark">{formatDate(displayUser.created_at)}</div>
                                                                <div className="text-muted small">Joined System</div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {/* Clinical Eligibility Card (For Donors or backup donors) */}
                                            {(displayUser.role === 'donor' || displayUser.willing_to_donate) && (
                                                <div className="card border-0 shadow-sm p-3 mb-4 rounded-3" style={{ background: '#ffffff' }}>
                                                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                                                        <i className="bi bi-activity text-danger"></i> Clinical Donation Eligibility (90-Day Cooldown)
                                                    </h6>
                                                    {displayUser.is_eligible ? (
                                                        <div className="alert alert-success d-flex align-items-center gap-3 mb-0 rounded-3 py-2 px-3">
                                                            <i className="bi bi-check-circle-fill fs-3 text-success"></i>
                                                            <div>
                                                                <div className="fw-bold">Clinically Eligible to Donate Blood</div>
                                                                <div className="small text-muted">
                                                                    This donor has no active recovery cooldown and meets all platform clinical criteria.
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="alert alert-warning mb-0 rounded-3 p-3">
                                                            <div className="d-flex align-items-center justify-content-between mb-2">
                                                                <div className="d-flex align-items-center gap-2 fw-bold text-dark">
                                                                    <i className="bi bi-hourglass-split text-warning fs-5"></i>
                                                                    Resting Period Active ({displayUser.days_until_eligible ?? 0} days remaining)
                                                                </div>
                                                                <span className="badge bg-warning text-dark fw-bold">
                                                                    {displayUser.recovery_percentage ?? 0}% Recovered
                                                                </span>
                                                            </div>
                                                            <div className="progress mb-2" style={{ height: '8px', borderRadius: '4px' }}>
                                                                <div
                                                                    className="progress-bar bg-warning progress-bar-striped progress-bar-animated"
                                                                    role="progressbar"
                                                                    style={{ width: `${displayUser.recovery_percentage ?? 0}%` }}
                                                                ></div>
                                                            </div>
                                                            <div className="small text-muted">
                                                                Last donated on <strong>{formatDate(displayUser.last_donation_date)}</strong>. A mandatory 90-day biological regeneration period is active to ensure donor health.
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Contact & Identity Details Card */}
                                            <div className="card border-0 shadow-sm p-3 mb-4 rounded-3" style={{ background: '#ffffff' }}>
                                                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                                                    <i className="bi bi-person-lines-fill text-primary"></i> Contact & Identity Details
                                                </h6>
                                                <div className="row g-3">
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">Email Address</div>
                                                        <div className="fw-semibold text-dark d-flex align-items-center gap-1">
                                                            <span>{displayUser.email}</span>
                                                            <a href={`mailto:${displayUser.email}`} className="text-primary text-decoration-none ms-1" title="Send Email">
                                                                <i className="bi bi-envelope"></i>
                                                            </a>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">Phone Number</div>
                                                        <div className="fw-semibold text-dark d-flex align-items-center gap-2">
                                                            <span>{displayUser.phone || '—'}</span>
                                                            {displayUser.phone && (
                                                                <a href={`tel:${displayUser.phone}`} className="btn btn-sm btn-outline-success py-0 px-2 rounded-pill" title="Call">
                                                                    <i className="bi bi-telephone-fill me-1"></i>Call
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">WhatsApp Number</div>
                                                        <div className="fw-semibold text-dark d-flex align-items-center gap-2">
                                                            <span>{displayUser.whatsapp_number || displayUser.phone || '—'}</span>
                                                            {(displayUser.whatsapp_number || displayUser.phone) && (
                                                                <a
                                                                    href={formatWhatsAppLink(displayUser.whatsapp_number || displayUser.phone) || '#'}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="btn btn-sm btn-success py-0 px-2 rounded-pill"
                                                                    title="Chat on WhatsApp"
                                                                >
                                                                    <i className="bi bi-whatsapp me-1"></i>WhatsApp
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">National CNIC</div>
                                                        <div className="fw-semibold text-dark font-monospace">{displayUser.cnic || '—'}</div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">City / Location</div>
                                                        <div className="fw-semibold text-dark">{displayUser.city || '—'}</div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="text-muted small">Registered On</div>
                                                        <div className="fw-semibold text-dark">{formatDate(displayUser.created_at)}</div>
                                                    </div>
                                                    {displayUser.father_name && (
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Father's Name</div>
                                                            <div className="fw-semibold text-dark">{displayUser.father_name}</div>
                                                        </div>
                                                    )}
                                                    {displayUser.dob && (
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Date of Birth</div>
                                                            <div className="fw-semibold text-dark">{formatDate(displayUser.dob)}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Recipient Medical Case Card */}
                                            {displayUser.role === 'recipient' && (
                                                <div className="card border-0 shadow-sm p-3 mb-4 rounded-3" style={{ background: '#ffffff' }}>
                                                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                                                        <i className="bi bi-hospital text-danger"></i> Patient & Hospital Requirements
                                                    </h6>
                                                    <div className="row g-3">
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Hospital Name</div>
                                                            <div className="fw-semibold text-dark">{displayUser.hospital_name || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Hospital Location / City</div>
                                                            <div className="fw-semibold text-dark">{displayUser.hospital_location || displayUser.city || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Needs Blood For / Diagnosis</div>
                                                            <div className="fw-semibold text-dark">{displayUser.needs_blood_for || 'Medical Treatment'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <div className="text-muted small">Patient CNIC</div>
                                                            <div className="fw-semibold text-dark font-monospace">{displayUser.patient_cnic || displayUser.cnic || '—'}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Role Activity History */}
                                            {displayUser.role === 'donor' && (
                                                <div className="card border-0 shadow-sm p-3 rounded-3" style={{ background: '#ffffff' }}>
                                                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                                                        <i className="bi bi-clock-history text-danger"></i> Blood Donation History
                                                    </h6>
                                                    {donationsList.length > 0 ? (
                                                        <div className="table-responsive">
                                                            <table className="table table-sm align-middle mb-0">
                                                                <thead>
                                                                    <tr className="text-muted small" style={{ fontSize: '0.75rem' }}>
                                                                        <th>DATE</th>
                                                                        <th>RECIPIENT / CASE</th>
                                                                        <th className="text-center">BLOOD</th>
                                                                        <th className="text-center">UNITS</th>
                                                                        <th className="text-center">STATUS</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {donationsList.map((d, i) => (
                                                                        <tr key={d.id || i}>
                                                                            <td className="small fw-semibold">{formatDate(d.donation_date)}</td>
                                                                            <td className="small">
                                                                                {d.recipient?.name ? (
                                                                                    <span className="fw-bold text-dark">{d.recipient.name}</span>
                                                                                ) : (
                                                                                    <span className="text-muted fst-italic">Direct Patient Case</span>
                                                                                )}
                                                                            </td>
                                                                            <td className="text-center">
                                                                                <span className="badge rounded-pill fw-bold px-2 py-1" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                                                                                    {d.blood_group}
                                                                                </span>
                                                                            </td>
                                                                            <td className="text-center fw-bold">{d.units}</td>
                                                                            <td className="text-center">
                                                                                <span className="badge rounded-pill bg-success text-white px-2 py-1">
                                                                                    {d.status || 'Completed'}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-4 text-muted small">
                                                            <i className="bi bi-inbox fs-3 d-block mb-1"></i>
                                                            No donation history recorded yet for this donor.
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {displayUser.role === 'recipient' && (
                                                <div className="card border-0 shadow-sm p-3 rounded-3" style={{ background: '#ffffff' }}>
                                                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                                                        <i className="bi bi-megaphone text-primary"></i> Posted Blood Requests
                                                    </h6>
                                                    {bloodRequestsList.length > 0 ? (
                                                        <div className="table-responsive">
                                                            <table className="table table-sm align-middle mb-0">
                                                                <thead>
                                                                    <tr className="text-muted small" style={{ fontSize: '0.75rem' }}>
                                                                        <th>DATE</th>
                                                                        <th>PATIENT</th>
                                                                        <th className="text-center">BLOOD</th>
                                                                        <th className="text-center">UNITS</th>
                                                                        <th className="text-center">URGENCY</th>
                                                                        <th className="text-center">STATUS</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {bloodRequestsList.map((r, i) => (
                                                                        <tr key={r.id || i}>
                                                                            <td className="small fw-semibold">{formatDate(r.created_at)}</td>
                                                                            <td className="small fw-bold text-dark">{r.patient_name}</td>
                                                                            <td className="text-center">
                                                                                <span className="badge rounded-pill fw-bold px-2 py-1" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                                                                                    {r.blood_group}
                                                                                </span>
                                                                            </td>
                                                                            <td className="text-center fw-bold">{r.units}</td>
                                                                            <td className="text-center">
                                                                                <span className={`badge rounded-pill px-2 py-1 text-white ${r.urgency_level === 'Critical' ? 'bg-danger' : r.urgency_level === 'High' ? 'bg-warning text-dark' : 'bg-info'}`}>
                                                                                    {r.urgency_level}
                                                                                </span>
                                                                            </td>
                                                                            <td className="text-center">
                                                                                <span className={`badge rounded-pill px-2 py-1 ${r.status === 'Fulfilled' ? 'bg-success text-white' : r.status === 'Cancelled' ? 'bg-secondary text-white' : 'bg-warning text-dark'}`}>
                                                                                    {r.status}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-4 text-muted small">
                                                            <i className="bi bi-inbox fs-3 d-block mb-1"></i>
                                                            No blood requests posted yet by this recipient.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Modal Footer */}
                                <div className="modal-footer border-0 p-3 bg-white d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <button
                                            type="button"
                                            className="btn btn-outline-primary rounded-pill px-3 py-1 small fw-semibold"
                                            onClick={() => handleTransitionToEdit(displayUser)}
                                        >
                                            <i className="bi bi-pencil me-1"></i>Edit Profile
                                        </button>
                                        {(displayUser.whatsapp_number || displayUser.phone) && (
                                            <a
                                                href={formatWhatsAppLink(displayUser.whatsapp_number || displayUser.phone) || '#'}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="btn btn-success rounded-pill px-3 py-1 small fw-semibold"
                                            >
                                                <i className="bi bi-whatsapp me-1"></i>WhatsApp Chat
                                            </a>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 py-1 small fw-semibold"
                                        onClick={handleCloseViewProfile}
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};
