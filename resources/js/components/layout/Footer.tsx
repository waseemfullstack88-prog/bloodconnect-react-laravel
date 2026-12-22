import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

interface ContactSettings {
    contact_email: string;
    contact_phone: string;
    contact_whatsapp: string;
    contact_address: string;
}

const DEFAULT_SETTINGS: ContactSettings = {
    contact_email: 'contact@bloodconnect.example.com',
    contact_phone: '+923000000000',
    contact_whatsapp: '+923000000000',
    contact_address: 'Online Blood Donation System — Pakistan',
};

export const Footer: React.FC = () => {
    const [settings, setSettings] = useState<ContactSettings>(DEFAULT_SETTINGS);

    useEffect(() => {
        api.get<{ settings: ContactSettings }>('/api/v1/public/settings')
            .then((res) => {
                if (res && res.settings) {
                    setSettings({
                        contact_email: res.settings.contact_email || DEFAULT_SETTINGS.contact_email,
                        contact_phone: res.settings.contact_phone || DEFAULT_SETTINGS.contact_phone,
                        contact_whatsapp: res.settings.contact_whatsapp || DEFAULT_SETTINGS.contact_whatsapp,
                        contact_address: res.settings.contact_address || DEFAULT_SETTINGS.contact_address,
                    });
                }
            })
            .catch(() => {});

        const handleUpdate = (e: Event) => {
            const customEvent = e as CustomEvent<ContactSettings>;
            if (customEvent.detail) {
                setSettings((prev) => ({ ...prev, ...customEvent.detail }));
            }
        };

        window.addEventListener('bloodconnect:settings-updated', handleUpdate);
        return () => {
            window.removeEventListener('bloodconnect:settings-updated', handleUpdate);
        };
    }, []);

    const cleanWhatsapp = (settings.contact_whatsapp || settings.contact_phone || '').replace(/[^0-9]/g, '');

    return (
        <footer className="site-footer">
            <div className="container">
                <div className="row g-4 mb-4">
                    <div className="col-lg-5">
                        <h4 className="fw-bold text-white mb-3">BloodConnect</h4>
                        <p className="small text-white-50 pe-lg-4">
                            Connecting voluntary blood donors directly with emergency patients and hospitals across Pakistan. We are a direct connection portal, not a blood bank. Every drop counts.
                        </p>
                    </div>

                    <div className="col-lg-3">
                        <h6 className="text-white fw-bold mb-3">Quick Links</h6>
                        <ul className="list-unstyled small">
                            <li className="mb-2"><Link to="/" className="text-white-50 text-decoration-none">About Us</Link></li>
                            <li className="mb-2"><Link to="/stories" className="text-white-50 text-decoration-none">Our Impact</Link></li>
                            <li className="mb-2"><Link to="/inbox" className="text-white-50 text-decoration-none"><i className="bi bi-inbox me-1 text-danger"></i> Local Mailbox (Mail Trap)</Link></li>
                            <li className="mb-2"><Link to="/" className="text-white-50 text-decoration-none">Privacy Policy</Link></li>
                        </ul>
                    </div>

                    <div className="col-lg-4">
                        <h6 className="text-white fw-bold mb-3">Contact Us</h6>
                        <p className="small text-white-50 mb-2">
                            <a
                                href={`mailto:${settings.contact_email}`}
                                className="text-white-50 text-decoration-none"
                            >
                                <i className="bi bi-envelope me-2"></i>
                                {settings.contact_email}
                            </a>
                        </p>
                        <p className="small text-white-50 mb-2">
                            {cleanWhatsapp ? (
                                <a
                                    href={`https://wa.me/${cleanWhatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white-50 text-decoration-none"
                                >
                                    <i className="bi bi-whatsapp me-2"></i>
                                    {settings.contact_whatsapp || settings.contact_phone}
                                </a>
                            ) : (
                                <span>
                                    <i className="bi bi-whatsapp me-2"></i>
                                    {settings.contact_whatsapp || settings.contact_phone}
                                </span>
                            )}
                        </p>
                        <p className="small text-white-50 mb-0">
                            {settings.contact_address}
                        </p>
                    </div>
                </div>

                <div className="pt-4 border-top border-secondary border-opacity-25 text-center small text-white-50">
                    &copy; {new Date().getFullYear()} BloodConnect Pakistan. All Rights Reserved.
                </div>
            </div>
        </footer>
    );
};
