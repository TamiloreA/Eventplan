import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export interface UserProfile {
    firstName: string;
    lastName: string;
    company: string;
    title: string;
    avatar: string | null;
    // Profile completion fields
    dateOfBirth?: string;
    hobbies?: string[];
    openToReferrals?: boolean;
    referralNotes?: string;
    idealClients?: string[];
    // Contact fields
    linkedIn?: string;
    website?: string;
}

export interface ContactPhone {
    _id: string;
    value: string;
    label: string;
    isPrimary: boolean;
}

export interface ContactEmail {
    _id: string;
    value: string;
    label: string;
    isPrimary: boolean;
}

interface ProfileResponse {
    profile: UserProfile;
    email?: string;
    phoneNumber: string;
}

interface ContactInfoResponse {
    phones: ContactPhone[];
    emails: ContactEmail[];
}

interface UpdateProfileData {
    firstName?: string;
    lastName?: string;
    company?: string;
    title?: string;
    // Profile completion fields
    dateOfBirth?: string;
    hobbies?: string[];
    openToReferrals?: boolean;
    referralNotes?: string;
    idealClients?: string[];
}

const getToken = () => useAuthStore.getState().tokens?.accessToken;

export const userApi = {
    getProfile: async () => {
        return api.get<ProfileResponse>('/user/profile', getToken());
    },

    updateProfile: async (data: UpdateProfileData) => {
        return api.put<{ profile: UserProfile }>('/user/profile', data, getToken());
    },

    // Contact info
    getContactInfo: async () => {
        return api.get<ContactInfoResponse>('/user/contact-info', getToken());
    },

    // Phones
    addPhone: async (value: string, label?: string) => {
        return api.post('/user/phones', { value, label }, getToken());
    },

    deletePhone: async (id: string) => {
        return api.delete(`/user/phones/${id}`, getToken());
    },

    setPhonePrimary: async (id: string) => {
        return api.put(`/user/phones/${id}/primary`, {}, getToken());
    },

    // Emails
    addEmail: async (value: string, label?: string) => {
        return api.post('/user/emails', { value, label }, getToken());
    },

    deleteEmail: async (id: string) => {
        return api.delete(`/user/emails/${id}`, getToken());
    },

    setEmailPrimary: async (id: string) => {
        return api.put(`/user/emails/${id}/primary`, {}, getToken());
    },

    // Follow-up template
    getFollowUpTemplate: async () => {
        return api.get<{ template: string }>('/user/follow-up-template', getToken());
    },

    updateFollowUpTemplate: async (template: string) => {
        return api.put<{ template: string }>('/user/follow-up-template', { template }, getToken());
    },
};
