// API Configuration
const API_BASE_URL = __DEV__
    ? 'https://followupnow-api.duckdns.org/api/v1'
    : 'https://followupnow-api.duckdns.org/api/v1';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: any;
}

interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    headers?: Record<string, string>;
    token?: string | null;
}

/**
 * API Client for making HTTP requests to the backend
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<ApiResponse<T>> {
    const { method = 'GET', body, headers = {}, token } = options;

    const requestHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...headers,
    };

    if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers: requestHeaders,
            body: body ? JSON.stringify(body) : undefined,
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'An error occurred',
                errors: data.errors,
            };
        }

        return {
            success: true,
            data: data.data,
            message: data.message,
        };
    } catch (error: any) {
        console.error('API Request Error:', error);
        return {
            success: false,
            message: error.message || 'Network error. Please check your connection.',
        };
    }
}

// Convenience methods
export const api = {
    get: <T>(endpoint: string, token?: string | null) =>
        apiRequest<T>(endpoint, { method: 'GET', token }),

    post: <T>(endpoint: string, body: any, token?: string | null) =>
        apiRequest<T>(endpoint, { method: 'POST', body, token }),

    put: <T>(endpoint: string, body: any, token?: string | null) =>
        apiRequest<T>(endpoint, { method: 'PUT', body, token }),

    delete: <T>(endpoint: string, token?: string | null) =>
        apiRequest<T>(endpoint, { method: 'DELETE', token }),
};

export { API_BASE_URL };
