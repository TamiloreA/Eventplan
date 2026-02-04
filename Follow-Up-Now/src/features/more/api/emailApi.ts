import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export type EmailProvider = 'google' | 'microsoft';

export interface EmailConnection {
    _id: string;
    provider: EmailProvider;
    email: string;
    lastSyncedAt?: string;
    createdAt: string;
}

export interface FollowUpMessage {
    _id: string;
    contactId: string;
    subject: string;
    status: 'pending' | 'sent' | 'delivered' | 'replied' | 'failed';
    sentAt?: string;
    repliedAt?: string;
    createdAt: string;
}

export interface ContactEngagementStats {
    totalSent: number;
    totalReplies: number;
    responseRate: number;
    engagementScore: 'hot' | 'warm' | 'cold' | 'unresponsive' | 'new';
}

interface GetConnectionsResponse {
    connections: EmailConnection[];
}

interface GetAuthUrlResponse {
    authUrl: string;
}

interface GetMessagesResponse {
    messages: FollowUpMessage[];
    stats: ContactEngagementStats;
}

interface SendMessagePayload {
    contactId: string;
    emailConnectionId: string;
    subject: string;
    body: string;
}

const getToken = () => useAuthStore.getState().tokens?.accessToken;

export const emailApi = {
    /**
     * Get OAuth authorization URL for a provider
     */
    getAuthUrl: async (provider: EmailProvider) => {
        return api.get<GetAuthUrlResponse>(`/email/auth/${provider}`, getToken());
    },

    /**
     * Get all connected email accounts
     */
    getConnections: async () => {
        return api.get<GetConnectionsResponse>('/email/connections', getToken());
    },

    /**
     * Disconnect an email account
     */
    disconnect: async (connectionId: string) => {
        return api.delete<{ message: string }>(`/email/connections/${connectionId}`, getToken());
    },

    /**
     * Save connection from frontend token exchange (expo-auth-session)
     */
    saveConnection: async (data: {
        provider: EmailProvider;
        accessToken: string;
        refreshToken?: string;
        expiresIn: number;
        email: string;
    }) => {
        return api.post<{ connected: boolean; provider: string; email: string }>('/email/connections', data, getToken());
    },
};

export const messageApi = {
    /**
     * Send a follow-up email
     */
    send: async (payload: SendMessagePayload) => {
        return api.post<{ message: string; messageId: string }>('/messages/send', payload, getToken());
    },

    /**
     * Get message history for a contact
     */
    getContactMessages: async (contactId: string) => {
        return api.get<GetMessagesResponse>(`/messages/contact/${contactId}`, getToken());
    },

    /**
     * Get all messages (with optional filters)
     */
    getAll: async (params?: { status?: string; page?: number; limit?: number }) => {
        const query = new URLSearchParams();
        if (params?.status) query.append('status', params.status);
        if (params?.page) query.append('page', String(params.page));
        if (params?.limit) query.append('limit', String(params.limit));

        const queryString = query.toString();
        return api.get<{ messages: FollowUpMessage[]; total: number }>(
            `/messages${queryString ? `?${queryString}` : ''}`,
            getToken()
        );
    },
};
