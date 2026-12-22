import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';

interface EmailItem {
    id: number;
    to_email: string;
    subject: string;
    body: string;
    type?: string;
    created_at: string;
}

export const MailViewerPage: React.FC = () => {
    const [emails, setEmails] = useState<EmailItem[]>([]);
    const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchEmails = async () => {
        setLoading(true);
        try {
            const res = await api.get<{ emails: EmailItem[] }>('/api/v1/public/inbox');
            setEmails(res.emails || []);
            if (res.emails && res.emails.length > 0) {
                setSelectedEmail(res.emails[0]);
            }
        } catch (err) {
            console.error('Failed to load local inbox:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmails();
    }, []);

    return (
        <div className="container py-5 flex-grow-1">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
                        <i className="bi bi-inbox text-danger me-2"></i> Local Mail Inbox
                    </h2>
                    <p className="text-muted small mb-0">
                        All system verification OTPs and alerts are captured here for local testing.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                    onClick={fetchEmails}
                >
                    <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                </button>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading emails...</span>
                    </div>
                </div>
            ) : emails.length === 0 ? (
                <div className="white-card p-5 text-center my-4">
                    <i className="bi bi-envelope-x display-1 text-muted opacity-25 mb-3 d-block"></i>
                    <h4 className="text-muted fw-bold">Inbox is empty</h4>
                    <p className="text-muted small mb-0">
                        Register a new account or request a password reset to see intercepted emails appear here.
                    </p>
                </div>
            ) : (
                <div className="row g-4">
                    {/* Email List Sidebar */}
                    <div className="col-md-4">
                        <div className="white-card p-0 overflow-hidden" style={{ maxHeight: '650px', overflowY: 'auto' }}>
                            <div className="list-group list-group-flush border-0">
                                {emails.map((email) => {
                                    const isSelected = selectedEmail?.id === email.id;
                                    return (
                                        <button
                                            key={email.id}
                                            type="button"
                                            className={`list-group-item list-group-item-action p-3 text-start border-bottom ${
                                                isSelected ? 'bg-light border-start border-danger border-4 fw-bold' : ''
                                            }`}
                                            onClick={() => setSelectedEmail(email)}
                                        >
                                            <div className="d-flex w-100 justify-content-between align-items-center mb-1">
                                                <small className="fw-bold text-truncate" style={{ maxWidth: '170px' }}>
                                                    {email.to_email}
                                                </small>
                                                <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                                                    {new Date(email.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </small>
                                            </div>
                                            <div className="small text-truncate" style={{ color: '#1D3557' }}>
                                                {email.subject}
                                            </div>
                                            <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                                                {new Date(email.created_at).toLocaleDateString()}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Email Body Preview */}
                    <div className="col-md-8">
                        {selectedEmail && (
                            <div className="white-card h-100 d-flex flex-column overflow-hidden" style={{ minHeight: '520px' }}>
                                <div className="p-4 border-bottom bg-light bg-opacity-50">
                                    <h4 className="fw-bold mb-3" style={{ color: '#1D3557' }}>
                                        {selectedEmail.subject}
                                    </h4>
                                    <div className="d-flex align-items-center">
                                        <div
                                            className="bg-secondary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3"
                                            style={{ width: '42px', height: '42px' }}
                                        >
                                            <i className="bi bi-person text-secondary fs-5"></i>
                                        </div>
                                        <div>
                                            <div className="small text-muted mb-0">
                                                To: <span className="text-dark fw-bold">{selectedEmail.to_email}</span>
                                            </div>
                                            <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                                                Sent: {new Date(selectedEmail.created_at).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 flex-grow-1" style={{ overflowY: 'auto', maxHeight: '550px' }}>
                                    <div
                                        className="border rounded-3 p-3 bg-white h-100 shadow-sm"
                                        style={{ overflowX: 'auto' }}
                                        dangerouslySetInnerHTML={{ __html: selectedEmail.body }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
