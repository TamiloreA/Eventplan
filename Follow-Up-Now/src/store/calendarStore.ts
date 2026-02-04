import { create } from 'zustand';
import { calendarApi } from '@/features/calendar/api/calendarApi';
import type { CalendarConnection, CalendarEvent, CalendarProvider } from '@/types/calendar';

interface CalendarState {
    // State
    connections: CalendarConnection[];
    events: CalendarEvent[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchConnections: () => Promise<void>;
    fetchEvents: (startDate?: string, endDate?: string) => Promise<void>;
    connectCalendar: (provider: CalendarProvider, code: string) => Promise<{ success: boolean; message?: string }>;
    disconnectCalendar: (connectionId: string) => Promise<{ success: boolean; message?: string }>;
    clearError: () => void;
    reset: () => void;
}

const initialState = {
    connections: [],
    events: [],
    isLoading: false,
    error: null,
};

export const useCalendarStore = create<CalendarState>()((set, get) => ({
    ...initialState,

    fetchConnections: async () => {
        set({ isLoading: true, error: null });

        const response = await calendarApi.getConnections();

        if (response.success && response.data) {
            set({ connections: response.data.connections, isLoading: false });
        } else {
            set({ error: response.message || 'Failed to fetch connections', isLoading: false });
        }
    },

    fetchEvents: async (startDate?: string, endDate?: string) => {
        set({ isLoading: true, error: null });

        const response = await calendarApi.getEvents(startDate, endDate);

        if (response.success && response.data) {
            set({ events: response.data.events, isLoading: false });
        } else {
            set({ error: response.message || 'Failed to fetch events', isLoading: false });
        }
    },

    connectCalendar: async (provider, code) => {
        set({ isLoading: true, error: null });

        const response = await calendarApi.handleCallback(provider, code);

        if (response.success && response.data) {
            // Refresh connections list
            await get().fetchConnections();
            set({ isLoading: false });
            return { success: true };
        } else {
            set({ error: response.message || 'Failed to connect calendar', isLoading: false });
            return { success: false, message: response.message };
        }
    },

    disconnectCalendar: async (connectionId) => {
        set({ isLoading: true, error: null });

        const response = await calendarApi.disconnect(connectionId);

        if (response.success) {
            // Refresh connections list
            await get().fetchConnections();
            set({ isLoading: false });
            return { success: true };
        } else {
            set({ error: response.message || 'Failed to disconnect calendar', isLoading: false });
            return { success: false, message: response.message };
        }
    },

    clearError: () => set({ error: null }),

    reset: () => set(initialState),
}));
