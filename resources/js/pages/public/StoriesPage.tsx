import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Story } from '../../types';

export const StoriesPage: React.FC = () => {
    const { user } = useAuth();
    const [videos, setVideos] = useState<Story[]>([]);
    const [images, setImages] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeVideo, setActiveVideo] = useState<Story | null>(null);

    useEffect(() => {
        api.get<{ videos: Story[]; images: Story[] }>('/api/v1/public/stories')
            .then((res) => {
                setVideos(res.videos);
                setImages(res.images);
            })
            .catch((err) => console.error('Failed to load stories:', err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="container py-5 flex-grow-1">
            {/* Header */}
            <div className="text-center mb-5 reveal">
                <h6 className="text-danger fw-bold text-uppercase tracking-widest mb-2">Inspirations & Vlogs</h6>
                <h1 className="fw-bold display-5">Stories of <span className="text-danger">Hope & Courage</span></h1>
                <p className="text-muted mx-auto" style={{ maxWidth: '650px' }}>
                    Witness the real life-saving impact of ordinary individuals across Pakistan who choose to donate blood and save precious lives.
                </p>

                {user?.role === 'admin' && (
                    <div className="mt-3">
                        <Link
                            to="/admin/stories"
                            className="btn btn-danger rounded-pill px-4 py-2 fw-semibold shadow-sm"
                            style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}
                        >
                            <i className="bi bi-camera-reels me-2"></i> Manage Stories & Upload Vlogs (Admin)
                        </Link>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading stories...</span>
                    </div>
                </div>
            ) : (
                <>
                    {/* Video Vlogs Section */}
                    {videos.length > 0 && (
                        <div className="mb-5">
                            <div className="d-flex align-items-center gap-2 mb-4">
                                <i className="bi bi-play-circle-fill text-danger fs-4"></i>
                                <h3 className="fw-bold m-0">Donor Vlogs & Interviews</h3>
                            </div>

                            <div className="row g-4">
                                {videos.map((video) => (
                                    <div key={video.id} className="col-md-6">
                                        <div
                                            className="glass-card overflow-hidden border-0 h-100"
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => setActiveVideo(video)}
                                        >
                                            <div className="position-relative" style={{ height: '260px' }}>
                                                <img
                                                    src={video.cover_url || '/images/vlog1.png'}
                                                    className="w-100 h-100"
                                                    alt={video.title}
                                                    style={{ objectFit: 'cover' }}
                                                />
                                                <div
                                                    className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                                                    style={{ background: 'rgba(0,0,0,0.3)' }}
                                                >
                                                    <div
                                                        className="rounded-circle bg-danger text-white d-flex align-items-center justify-content-center shadow"
                                                        style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
                                                    >
                                                        <i className="bi bi-play-fill ms-1"></i>
                                                    </div>
                                                </div>
                                                {video.category && (
                                                    <span className="position-absolute top-0 start-0 m-3 badge bg-danger px-3 py-2 rounded-pill">
                                                        {video.category}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="p-4">
                                                <h4 className="fw-bold mb-2">{video.title}</h4>
                                                {video.meta && (
                                                    <p className="small text-muted mb-0">
                                                        <i className="bi bi-clock me-1"></i> {video.meta}
                                                    </p>
                                                )}
                                                {video.description && (
                                                    <p className="text-muted mt-2 mb-0 small">{video.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Moments of Hope Photo Gallery */}
                    {images.length > 0 && (
                        <div className="mt-5">
                            <div className="d-flex align-items-center gap-2 mb-4">
                                <i className="bi bi-images text-danger fs-4"></i>
                                <h3 className="fw-bold m-0">Moments of Hope Gallery</h3>
                            </div>

                            <div className="row g-4">
                                {images.map((img) => (
                                    <div key={img.id} className="col-md-6 col-lg-4">
                                        <div className="glass-card overflow-hidden border-0 h-100 d-flex flex-column">
                                            <div style={{ height: '220px' }}>
                                                <img
                                                    src={img.cover_url || '/images/featured_blood_drive.png'}
                                                    className="w-100 h-100"
                                                    alt={img.title}
                                                    style={{ objectFit: 'cover' }}
                                                />
                                            </div>
                                            <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                                                <div>
                                                    <h5 className="fw-bold mb-2">{img.title}</h5>
                                                    <p className="text-muted small mb-0">{img.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* Become a Hero Today Button (Matching Old Project) */}
                    <div className="text-center mt-5 pt-3">
                        <Link to="/register" className="btn btn-danger btn-lg rounded-pill px-5 py-3 fw-bold shadow-lg">
                            Become a Hero Today
                        </Link>
                    </div>
                </>
            )}

            {/* Video Player Modal */}
            {activeVideo && (
                <div
                    className="modal show d-block"
                    tabIndex={-1}
                    style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1050 }}
                    onClick={() => setActiveVideo(null)}
                >
                    <div
                        className="modal-dialog modal-lg modal-dialog-centered"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content bg-black border-0 rounded-4 overflow-hidden text-white">
                            <div className="modal-header border-0 py-3 px-4">
                                <h5 className="modal-title fw-bold">{activeVideo.title}</h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setActiveVideo(null)}
                                ></button>
                            </div>
                            <div className="modal-body p-0">
                                {activeVideo.media_url ? (
                                    <video
                                        src={activeVideo.media_url}
                                        controls
                                        autoPlay
                                        playsInline
                                        className="w-100"
                                        style={{ maxHeight: '70vh' }}
                                    ></video>
                                ) : (
                                    <div className="position-relative text-center" style={{ maxHeight: '70vh' }}>
                                        <img
                                            src={activeVideo.cover_url || '/images/vlog1.png'}
                                            alt={activeVideo.title}
                                            className="w-100"
                                            style={{ maxHeight: '60vh', objectFit: 'cover' }}
                                        />
                                        <div className="p-4 bg-dark">
                                            <p className="lead mb-1">{activeVideo.title}</p>
                                            <p className="small text-muted mb-0">{activeVideo.category} • {activeVideo.meta || 'Documentary'}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
