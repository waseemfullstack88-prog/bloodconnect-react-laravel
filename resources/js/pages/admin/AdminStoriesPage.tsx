import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { Story } from '../../types';

export const AdminStoriesPage: React.FC = () => {
    const [stories, setStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [storyType, setStoryType] = useState<'image' | 'video'>('image');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [meta, setMeta] = useState('');
    const [description, setDescription] = useState('');
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [thumbFile, setThumbFile] = useState<File | null>(null);

    const [submitting, setSubmitting] = useState(false);
    const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

    const fetchStories = async () => {
        setLoading(true);
        try {
            const res = await api.get<{ stories: Story[] }>('/api/v1/admin/stories');
            setStories(res.stories);
        } catch (err) {
            console.error('Failed to load stories:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStories();
    }, []);

    const handleMove = async (id: number, direction: 'up' | 'down') => {
        try {
            const res = await api.post(`/api/v1/admin/stories/${id}/move`, { direction });
            setStories(res.stories);
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to reorder.' });
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this story?')) return;
        try {
            await api.delete(`/api/v1/admin/stories/${id}`);
            setAlertMessage({ type: 'success', text: 'Story removed successfully.' });
            fetchStories();
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to delete story.' });
        }
    };

    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setAlertMessage(null);

        const formData = new FormData();
        formData.append('type', storyType);
        formData.append('title', title);
        if (category) formData.append('category', category);
        if (meta) formData.append('meta', meta);
        if (description) formData.append('description', description);
        if (mediaFile) formData.append('media_file', mediaFile);
        if (thumbFile) formData.append('thumbnail_file', thumbFile);

        try {
            await api.postForm('/api/v1/admin/stories', formData);
            setAlertMessage({ type: 'success', text: 'New story added successfully!' });
            setIsCreateOpen(false);
            setTitle('');
            setCategory('');
            setMeta('');
            setDescription('');
            setMediaFile(null);
            setThumbFile(null);
            fetchStories();
        } catch (err: any) {
            setAlertMessage({ type: 'danger', text: err.message || 'Failed to publish story.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-vh-100 py-4 py-md-5" style={{ backgroundColor: '#eef7ee' }}>
            <div className="container">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-camera-reels-fill text-danger fs-3"></i>
                            <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Stories & Gallery Manager</h2>
                        </div>
                        <p className="text-muted small mb-0">Curate photo stories, donor spotlights, and video vlogs</p>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <button
                            type="button"
                            className="btn btn-danger rounded-pill px-4 fw-semibold shadow-sm"
                            style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                            onClick={() => setIsCreateOpen(true)}
                        >
                            <i className="bi bi-plus-circle me-1"></i> Add New Story
                        </button>
                        <Link
                            to="/admin/overview"
                            className="btn btn-outline-secondary rounded-pill px-4 fw-semibold text-decoration-none shadow-sm"
                            style={{ borderColor: '#ced4da', color: '#495057', backgroundColor: '#ffffff' }}
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                </div>

            {alertMessage && (
                <div className={`alert alert-${alertMessage.type} alert-dismissible fade show py-2 mb-4`} role="alert">
                    <span className="small">{alertMessage.text}</span>
                    <button type="button" className="btn-close" onClick={() => setAlertMessage(null)}></button>
                </div>
            )}

            <div className="glass-card p-4 border-0 shadow-sm">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading stories...</span>
                        </div>
                    </div>
                ) : stories.length === 0 ? (
                    <div className="text-center py-5">
                        <p className="text-muted m-0">No published stories found.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle table-hover">
                            <thead className="table-light">
                                <tr>
                                    <th>Pos</th>
                                    <th>Cover</th>
                                    <th>Title</th>
                                    <th>Type</th>
                                    <th>Category / Meta</th>
                                    <th>Reorder</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stories.map((s, idx) => (
                                    <tr key={s.id}>
                                        <td className="fw-bold text-muted small">{s.position}</td>
                                        <td>
                                            <img
                                                src={s.cover_url || '/images/featured_blood_drive.png'}
                                                alt={s.title}
                                                className="rounded-3"
                                                style={{ width: '60px', height: '40px', objectFit: 'cover' }}
                                            />
                                        </td>
                                        <td className="fw-bold text-dark">
                                            {s.title}
                                            {s.description && (
                                                <p className="small text-muted text-truncate mb-0" style={{ maxWidth: '300px' }}>
                                                    {s.description}
                                                </p>
                                            )}
                                        </td>
                                        <td>
                                            <span className={`badge rounded-pill ${s.type === 'video' ? 'bg-danger' : 'bg-primary'}`}>
                                                {s.type}
                                            </span>
                                        </td>
                                        <td className="small text-muted">
                                            {s.category && <span className="badge bg-light text-dark border me-1">{s.category}</span>}
                                            {s.meta}
                                        </td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    disabled={idx === 0}
                                                    onClick={() => handleMove(s.id, 'up')}
                                                    title="Move Up"
                                                >
                                                    <i className="bi bi-arrow-up"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    disabled={idx === stories.length - 1}
                                                    onClick={() => handleMove(s.id, 'down')}
                                                    title="Move Down"
                                                >
                                                    <i className="bi bi-arrow-down"></i>
                                                </button>
                                            </div>
                                        </td>
                                        <td className="text-end">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(s.id)}
                                                title="Delete story"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Story Modal */}
            {isCreateOpen && (
                <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 rounded-4 shadow-lg">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold">Publish New Story</h5>
                                <button type="button" className="btn-close" onClick={() => setIsCreateOpen(false)}></button>
                            </div>

                            <form onSubmit={handleCreateSubmit}>
                                <div className="modal-body py-3">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Story Type *</label>
                                        <select
                                            className="form-select"
                                            value={storyType}
                                            onChange={(e) => setStoryType(e.target.value as 'image' | 'video')}
                                        >
                                            <option value="image">Image Photo Story</option>
                                            <option value="video">Video Vlog</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Title *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. Life-Saving Donor Spotlight"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="row g-2 mb-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Category Badge</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. VLOG #15"
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Meta Info</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. 4:30 • By Dr. Tariq"
                                                value={meta}
                                                onChange={(e) => setMeta(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Description</label>
                                        <textarea
                                            className="form-control"
                                            rows={2}
                                            placeholder="Detailed story narrative..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                        ></textarea>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">
                                            Upload Media File ({storyType === 'image' ? 'JPG/PNG Image' : 'MP4 Video'})
                                        </label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept={storyType === 'image' ? 'image/*' : 'video/*'}
                                            onChange={(e) => setMediaFile(e.target.files ? e.target.files[0] : null)}
                                        />
                                    </div>

                                    {storyType === 'video' && (
                                        <div className="mb-3">
                                            <label className="form-label small fw-bold text-muted">Upload Video Cover Thumbnail</label>
                                            <input
                                                type="file"
                                                className="form-control"
                                                accept="image/*"
                                                onChange={(e) => setThumbFile(e.target.files ? e.target.files[0] : null)}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="modal-footer border-0 pt-0">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setIsCreateOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-premium"
                                        disabled={submitting || !title}
                                    >
                                        {submitting ? 'Publishing...' : 'Publish Story'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            </div>
        </div>
    );
};
