/**
 * BloodConnect API Client
 * Built with native fetch, CSRF token handling, and session credentials
 */

function getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        const raw = parts.pop()?.split(';').shift();
        return raw ? decodeURIComponent(raw) : null;
    }
    return null;
}

let csrfHandshakePromise: Promise<void> | null = null;

export async function ensureCsrfHandshake(): Promise<void> {
    if (!getCookie('XSRF-TOKEN')) {
        if (!csrfHandshakePromise) {
            csrfHandshakePromise = fetch('/sanctum/csrf-cookie', {
                credentials: 'include',
                headers: { 'Accept': 'application/json' },
            }).then(() => {
                csrfHandshakePromise = null;
            }).catch((err) => {
                csrfHandshakePromise = null;
                console.warn('CSRF cookie handshake warning:', err);
            });
        }
        await csrfHandshakePromise;
    }
}

export interface ApiResponse<T = any> {
    data?: T;
    message?: string;
    errors?: Record<string, string[]>;
    [key: string]: any;
}

async function request<T = any>(url: string, options: RequestInit = {}): Promise<T> {
    const method = options.method?.toUpperCase() || 'GET';

    // Ensure CSRF token for state-changing requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        await ensureCsrfHandshake();
    }

    const token = getCookie('XSRF-TOKEN');
    const headers: Record<string, string> = {
        'Accept': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
        headers['X-XSRF-TOKEN'] = token;
    }

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
        const error: any = new Error(data?.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        error.errors = data?.errors || {};
        throw error;
    }

    return data as T;
}

export const api = {
    get: <T = any>(url: string) => request<T>(url, { method: 'GET' }),

    post: <T = any>(url: string, body?: any) =>
        request<T>(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
        }),

    put: <T = any>(url: string, body?: any) =>
        request<T>(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
        }),

    patch: <T = any>(url: string, body?: any) =>
        request<T>(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
        }),

    delete: <T = any>(url: string) => request<T>(url, { method: 'DELETE' }),

    postForm: <T = any>(url: string, formData: FormData) =>
        request<T>(url, {
            method: 'POST',
            body: formData,
        }),
};
