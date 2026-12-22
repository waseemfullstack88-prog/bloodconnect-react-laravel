export type UserRole = 'donor' | 'recipient' | 'admin';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UrgencyLevel = 'Normal' | 'High' | 'Critical';

export type RequestStatus = 'Pending' | 'Approved' | 'Fulfilled' | 'Cancelled' | 'Rejected';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    blood_group: BloodGroup;
    phone: string;
    whatsapp_number: string;
    cnic: string;
    city: string;
    father_name?: string | null;
    hospital_name?: string | null;
    hospital_location?: string | null;
    dob?: string | null;
    last_donation_date?: string | null;
    is_eligible?: boolean;
    days_until_eligible?: number;
    recovery_percentage?: number;
    willing_to_donate?: boolean;
    needs_blood_for?: string | null;
    patient_cnic?: string | null;
    is_active?: boolean;
    unread_alerts_count?: number;
    donations_count?: number;
    blood_requests_count?: number;
    received_donations_count?: number;
    total_units_donated?: number;
    donations?: Donation[];
    received_donations?: Donation[];
    receivedDonations?: Donation[];
    blood_requests?: BloodRequest[];
    bloodRequests?: BloodRequest[];
    created_at?: string;
}

export interface BloodRequest {
    id: number;
    user_id: number;
    patient_name: string;
    patient_cnic: string;
    blood_group: BloodGroup;
    units: number;
    hospital_location: string;
    urgency_level: UrgencyLevel;
    status: RequestStatus;
    description?: string | null;
    created_at: string;
    user?: Partial<User>;
}

export interface DirectBloodRequest {
    id: number;
    recipient_id: number;
    donor_id: number;
    blood_group: BloodGroup;
    units: number;
    hospital_location: string;
    patient_name: string;
    contact_phone: string;
    message?: string | null;
    status: 'Pending' | 'Accepted' | 'Completed' | 'Cancelled' | 'Declined';
    created_at: string;
    donor?: Partial<User>;
    recipient?: Partial<User>;
}

export interface Donation {
    id: number;
    user_id: number;
    recipient_id?: number | null;
    blood_request_id?: number | null;
    blood_group: BloodGroup;
    units: number;
    donation_date: string;
    status: string;
    source?: 'request' | 'external';
    camp_name?: string | null;
    location?: string | null;
    notes?: string | null;
    created_at: string;
    donor?: Partial<User>;
    recipient?: Partial<User>;
    blood_request?: Partial<BloodRequest>;
}

export interface DonorAlert {
    id: number;
    donor_id: number;
    blood_request_id: number;
    blood_group: BloodGroup;
    urgency_level: UrgencyLevel;
    hospital_location: string;
    patient_name: string;
    units: number;
    requester_name?: string | null;
    requester_phone?: string | null;
    requester_whatsapp?: string | null;
    is_read: boolean;
    created_at: string;
    blood_request?: BloodRequest;
}

export interface Story {
    id: number;
    type: 'image' | 'video';
    title: string;
    category?: string | null;
    meta?: string | null;
    description?: string | null;
    media_path?: string | null;
    thumbnail_path?: string | null;
    media_url?: string | null;
    cover_url?: string | null;
    position: number;
    created_at: string;
}

export interface PlatformStats {
    donor_count: number;
    hearts_healed: number;
    active_network: string;
    donations_count: number;
    requests_count: number;
    fulfilled_count: number;
    blood_group_counts: Record<BloodGroup, number>;
}
