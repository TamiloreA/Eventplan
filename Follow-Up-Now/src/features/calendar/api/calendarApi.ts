import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type {
    CalendarProvider,
    AuthUrlResponse,
    CallbackResponse,
    ConnectionsResponse,
    EventsResponse
} from '@/types/calendar';

// Helper to get current auth token
const getToken = () => useAuthStore.getState().tokens?.accessToken;

/**
 * Calendar API Service
 */
export const calendarApi = {
    /**
     * Get OAuth URL for a calendar provider
     */
    getAuthUrl: async (provider: CalendarProvider) => {
        return api.get<AuthUrlResponse>(`/calendar/auth/${provider}`, getToken());
    },

    /**
     * Handle OAuth callback with authorization code
     */
    handleCallback: async (provider: CalendarProvider, code: string) => {
        return api.post<CallbackResponse>(`/calendar/callback/${provider}`, { code }, getToken());
    },

    /**
     * Get user's connected calendars
     */
    getConnections: async () => {
        return api.get<ConnectionsResponse>('/calendar/connections', getToken());
    },

    /**
     * Disconnect a calendar
     */
    disconnect: async (connectionId: string) => {
        return api.delete(`/calendar/connections/${connectionId}`, getToken());
    },

    /**
     * Save connection from frontend token exchange (expo-auth-session)
     */
    saveConnection: async (data: {
        provider: CalendarProvider;
        accessToken: string;
        refreshToken?: string;
        expiresIn: number;
        email: string;
    }) => {
        return api.post<CallbackResponse>('/calendar/connections', data, getToken());
    },

    /**
     * Get events from connected calendars
     */
    getEvents: async (startDate?: string, endDate?: string) => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const query = params.toString() ? `?${params.toString()}` : '';
        return api.get<EventsResponse>(`/calendar/events${query}`, getToken());
    },
};
