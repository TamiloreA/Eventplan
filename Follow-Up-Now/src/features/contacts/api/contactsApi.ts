import { api, apiRequest } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export interface ContactEmail {
    label?: string;
    value: string;
}

export interface ContactPhone {
    label?: string;
    value: string;
}

export interface Contact {
    _id: string;
    userId: string;
    firstName: string;
    lastName?: string;
    emails: ContactEmail[];
    phoneNumbers: ContactPhone[];
    company?: string;
    jobTitle?: string;
    avatar?: string;
    notes?: string;
    tags: string[];
    source: 'phone' | 'scan' | 'manual' | 'import';
    deviceContactId?: string;
    lastInteraction?: string;
    // Engagement stats
    totalMessagesSent: number;
    totalReplies: number;
    responseRate: number;
    lastContactedAt?: string;
    engagementScore: 'hot' | 'warm' | 'cold' | 'unresponsive' | 'new';
    // Social/Web links
    linkedIn?: string;
    website?: string;
    // Personal details
    dateOfBirth?: string;
    hobbies?: string[];
    openToReferrals?: boolean;
    referralNotes?: string;
    idealClients?: string[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateContactData {
    firstName: string;
    lastName?: string;
    emails?: ContactEmail[];
    phoneNumbers?: ContactPhone[];
    company?: string;
    jobTitle?: string;
    avatar?: string;
    notes?: string;
    tags?: string[];
    source?: 'phone' | 'scan' | 'manual' | 'import';
    deviceContactId?: string;
    linkedIn?: string;
    website?: string;
    // Personal details
    dateOfBirth?: string;
    hobbies?: string[];
    openToReferrals?: boolean;
    referralNotes?: string;
    idealClients?: string[];
}

export interface BulkImportData {
    contacts: CreateContactData[];
    skipDuplicates?: boolean;
}

interface ContactResponse {
    contact: Contact;
}

interface ContactsListResponse {
    contacts: Contact[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

interface BulkImportResponse {
    results: {
        imported: number;
        skipped: number;
        errors: string[];
        contacts: {
            _id: string;
            firstName: string;
            lastName?: string;
            emails?: { value: string }[];
        }[];
    };
}

interface BulkDeleteResponse {
    deleted: number;
}

interface SearchResponse {
    contacts: Contact[];
}

export interface ContactInsight {
    _id: string;
    name: string;
    initials: string;
    email?: string;
    interactions: number;
    responseRate: number;
    lastContactedAt?: string;
    daysSinceContact: number | null;
    insight: string;
    type: 'warning' | 'info' | 'success';
    engagementScore: string;
}

interface InsightsResponse {
    insights: ContactInsight[];
}

const getToken = () => useAuthStore.getState().tokens?.accessToken;

export const contactsApi = {
    importContact: async (data: CreateContactData) => {
        return api.post<ContactResponse>('/contacts', data, getToken());
    },

    bulkImport: async (data: BulkImportData) => {
        return api.post<BulkImportResponse>('/contacts/bulk', data, getToken());
    },

    getContacts: async (page = 1, limit = 20) => {
        return api.get<ContactsListResponse>(`/contacts?page=${page}&limit=${limit}`, getToken());
    },

    getContact: async (id: string) => {
        return api.get<ContactResponse>(`/contacts/${id}`, getToken());
    },

    updateContact: async (id: string, data: Partial<CreateContactData>) => {
        return api.put<ContactResponse>(`/contacts/${id}`, data, getToken());
    },

    deleteContact: async (id: string) => {
        return api.delete(`/contacts/${id}`, getToken());
    },

    bulkDelete: async (ids: string[]) => {
        return apiRequest<BulkDeleteResponse>('/contacts/bulk', {
            method: 'DELETE',
            body: { ids },
            token: getToken(),
        });
    },

    searchContacts: async (query: string, limit = 20) => {
        return api.get<SearchResponse>(`/contacts/search?q=${encodeURIComponent(query)}&limit=${limit}`, getToken());
    },

    getInsights: async (limit = 10) => {
        return api.get<InsightsResponse>(`/contacts/insights?limit=${limit}`, getToken());
    },
};
