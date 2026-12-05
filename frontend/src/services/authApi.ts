
const API_BASE_URL = 'http://127.0.0.1:8000';

export interface User {
    id: number;
    username: string;
    email: string;
    role: 'Admin' | 'Operator' | 'Viewer';
    is_active: boolean;
}

interface LoginResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
}

const TOKEN_KEY = 'factoryos_access_token';

export function getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
}

export function logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
}

async function parseResponse<T>(response: Response): Promise<T> {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail || `API request failed: ${response.status}`,
        );
    }

    return data as T;
}

export async function login(
    username: string,
    password: string,
): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });

    const result = await parseResponse<LoginResponse>(response);

    sessionStorage.setItem(TOKEN_KEY, result.access_token);

    try {
        return await getCurrentUser();
    } catch (error) {
        logout();
        throw error;
    }
}

export async function getCurrentUser(): Promise<User> {
    const token = getToken();

    if (!token) {
        throw new Error('Authentication required');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return parseResponse<User>(response);
}

export async function authenticatedFetch(
    endpoint: string,
    options: RequestInit = {},
): Promise<Response> {
    const token = getToken();

    if (!token) {
        throw new Error('Authentication required');
    }

    const headers = new Headers(options.headers);

    headers.set('Authorization', `Bearer ${token}`);

    return fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });
}
