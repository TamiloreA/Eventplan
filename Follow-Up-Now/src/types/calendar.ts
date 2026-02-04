/**
 * Calendar Types - Frontend
 */

export type CalendarProvider = 'google' | 'outlook' | 'calendly';

export interface CalendarConnection {
    _id: string;
    provider: CalendarProvider;
    email: string;
    lastSynced?: string;
    createdAt: string;
}

export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    attendees?: string[];
    provider: CalendarProvider;
}

export interface AuthUrlResponse {
    authUrl: string;
}

export interface CallbackResponse {
    connected: boolean;
    provider: CalendarProvider;
    email: string;
}

export interface ConnectionsResponse {
    connections: CalendarConnection[];
}

export interface EventsResponse {
    events: CalendarEvent[];
    message?: string;
}
