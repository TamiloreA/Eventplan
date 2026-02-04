import { create } from 'zustand';
import { userApi, UserProfile, ContactPhone, ContactEmail } from '@/features/more/api/userApi';

interface ContactItem {
    id: string;
    value: string;
    label: string;
    isPrimary: boolean;
}

interface UserState {
    // Profile data
    profile: UserProfile | null;
    profileLoaded: boolean;

    // Contact info
    phones: ContactItem[];
    emails: ContactItem[];
    contactInfoLoaded: boolean;

    // Loading states
    isLoadingProfile: boolean;
    isLoadingContactInfo: boolean;

    // Actions
    fetchProfile: () => Promise<void>;
    updateProfile: (data: Partial<UserProfile>) => Promise<void>;

    fetchContactInfo: () => Promise<void>;
    addPhone: (value: string, label?: string) => Promise<void>;
    deletePhone: (id: string) => Promise<void>;
    setPhonePrimary: (id: string) => Promise<void>;
    addEmail: (value: string, label?: string) => Promise<void>;
    deleteEmail: (id: string) => Promise<void>;
    setEmailPrimary: (id: string) => Promise<void>;

    // Reset
    reset: () => void;
}

const initialState = {
    profile: null,
    profileLoaded: false,
    phones: [],
    emails: [],
    contactInfoLoaded: false,
    isLoadingProfile: false,
    isLoadingContactInfo: false,
};

export const useUserStore = create<UserState>()((set, get) => ({
    ...initialState,

    fetchProfile: async () => {
        // Skip if already loaded
        if (get().profileLoaded) return;

        set({ isLoadingProfile: true });
        try {
            const response = await userApi.getProfile();
            if (response.success && response.data) {
                set({
                    profile: response.data.profile,
                    profileLoaded: true,
                });
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            set({ isLoadingProfile: false });
        }
    },

    updateProfile: async (data) => {
        try {
            const response = await userApi.updateProfile(data);
            if (response.success && response.data) {
                set({ profile: response.data.profile });
            }
        } catch (error) {
            console.error('Failed to update profile:', error);
        }
    },

    fetchContactInfo: async () => {
        // Skip if already loaded
        if (get().contactInfoLoaded) return;

        set({ isLoadingContactInfo: true });
        try {
            const response = await userApi.getContactInfo();
            if (response.success && response.data) {
                set({
                    phones: response.data.phones.map(p => ({
                        id: p._id,
                        value: p.value,
                        label: p.label,
                        isPrimary: p.isPrimary,
                    })),
                    emails: response.data.emails.map(e => ({
                        id: e._id,
                        value: e.value,
                        label: e.label,
                        isPrimary: e.isPrimary,
                    })),
                    contactInfoLoaded: true,
                });
            }
        } catch (error) {
            console.error('Failed to fetch contact info:', error);
        } finally {
            set({ isLoadingContactInfo: false });
        }
    },

    addPhone: async (value, label) => {
        try {
            await userApi.addPhone(value, label);
            // Force refresh
            set({ contactInfoLoaded: false });
            get().fetchContactInfo();
        } catch (error) {
            console.error('Failed to add phone:', error);
        }
    },

    deletePhone: async (id) => {
        try {
            await userApi.deletePhone(id);
            set({ phones: get().phones.filter(p => p.id !== id) });
        } catch (error) {
            console.error('Failed to delete phone:', error);
        }
    },

    setPhonePrimary: async (id) => {
        try {
            await userApi.setPhonePrimary(id);
            // Force refresh after swap
            set({ contactInfoLoaded: false });
            get().fetchContactInfo();
        } catch (error) {
            console.error('Failed to set primary phone:', error);
        }
    },

    addEmail: async (value, label) => {
        try {
            await userApi.addEmail(value, label);
            set({ contactInfoLoaded: false });
            get().fetchContactInfo();
        } catch (error) {
            console.error('Failed to add email:', error);
        }
    },

    deleteEmail: async (id) => {
        try {
            await userApi.deleteEmail(id);
            set({ emails: get().emails.filter(e => e.id !== id) });
        } catch (error) {
            console.error('Failed to delete email:', error);
        }
    },

    setEmailPrimary: async (id) => {
        try {
            await userApi.setEmailPrimary(id);
            set({ contactInfoLoaded: false });
            get().fetchContactInfo();
        } catch (error) {
            console.error('Failed to set primary email:', error);
        }
    },

    reset: () => set(initialState),
}));
