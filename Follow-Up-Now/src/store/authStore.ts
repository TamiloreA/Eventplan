import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, User, AuthTokens, RegisterData } from '@/features/auth/api/authApi';

interface AuthState {
    user: User | null;
    tokens: AuthTokens | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    biometricEnabled: boolean;

    registrationData: Partial<RegisterData> | null;
    pendingPhoneNumber: string | null;

    // Actions
    setRegistrationData: (data: Partial<RegisterData>) => void;
    setPendingPhoneNumber: (phone: string) => void;

    register: (data: RegisterData) => Promise<{ success: boolean; message?: string }>;
    requestOTP: (phoneNumber: string) => Promise<{ success: boolean; message?: string }>;
    requestLoginOTP: (phoneNumber: string) => Promise<{ success: boolean; message?: string }>;
    resendOTP: (phoneNumber: string) => Promise<{ success: boolean; message?: string }>;
    verifyOTP: (phoneNumber: string, otp: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => Promise<void>;
    refreshToken: () => Promise<boolean>;

    clearError: () => void;
    reset: () => void;
    setBiometricEnabled: (enabled: boolean) => void;
}

const initialState = {
    user: null,
    tokens: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    biometricEnabled: false,
    registrationData: null,
    pendingPhoneNumber: null,
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            ...initialState,

            setRegistrationData: (data) => {
                set({ registrationData: { ...get().registrationData, ...data } });
            },

            setPendingPhoneNumber: (phone) => {
                set({ pendingPhoneNumber: phone });
            },

            register: async (data) => {
                set({ isLoading: true, error: null });

                const response = await authApi.register(data);

                if (response.success) {
                    set({
                        isLoading: false,
                        pendingPhoneNumber: data.phoneNumber,
                        registrationData: data,
                    });
                    return { success: true };
                } else {
                    set({ isLoading: false, error: response.message });
                    return { success: false, message: response.message };
                }
            },

            requestOTP: async (phoneNumber) => {
                set({ isLoading: true, error: null });

                const response = await authApi.requestOTP(phoneNumber);

                if (response.success) {
                    set({ isLoading: false, pendingPhoneNumber: phoneNumber });
                    return { success: true };
                } else {
                    set({ isLoading: false, error: response.message });
                    return { success: false, message: response.message };
                }
            },

            requestLoginOTP: async (phoneNumber) => {
                set({ isLoading: true, error: null });

                const response = await authApi.requestLoginOTP(phoneNumber);

                if (response.success) {
                    set({ isLoading: false, pendingPhoneNumber: phoneNumber });
                    return { success: true };
                } else {
                    set({ isLoading: false, error: response.message });
                    return { success: false, message: response.message };
                }
            },

            resendOTP: async (phoneNumber) => {
                set({ isLoading: true, error: null });

                const response = await authApi.resendOTP(phoneNumber);

                set({ isLoading: false });

                if (response.success) {
                    return { success: true };
                } else {
                    set({ error: response.message });
                    return { success: false, message: response.message };
                }
            },

            verifyOTP: async (phoneNumber, otp) => {
                set({ isLoading: true, error: null });

                const response = await authApi.verifyOTP({ phoneNumber, otp });

                if (response.success && response.data) {
                    set({
                        isLoading: false,
                        user: response.data.user,
                        tokens: response.data.tokens,
                        isAuthenticated: true,
                        pendingPhoneNumber: null,
                        registrationData: null,
                    });
                    return { success: true };
                } else {
                    set({ isLoading: false, error: response.message });
                    return { success: false, message: response.message };
                }
            },

            logout: async () => {
                const { tokens } = get();

                if (tokens?.accessToken) {
                    await authApi.logout(tokens.accessToken);
                }

                set(initialState);
            },

            refreshToken: async () => {
                const { tokens } = get();

                if (!tokens?.refreshToken) {
                    return false;
                }

                const response = await authApi.refresh(tokens.refreshToken);

                if (response.success && response.data) {
                    set({ tokens: response.data.tokens });
                    return true;
                }

                // Refresh failed, logout
                set(initialState);
                return false;
            },

            clearError: () => set({ error: null }),

            reset: () => set(initialState),

            setBiometricEnabled: (enabled) => set({ biometricEnabled: enabled }),
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                user: state.user,
                tokens: state.tokens,
                isAuthenticated: state.isAuthenticated,
                biometricEnabled: state.biometricEnabled,
            }),
        }
    )
);
