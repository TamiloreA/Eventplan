import { api } from '@/lib/api';

// Types
export interface User {
    _id: string;
    phoneNumber: string;
    email?: string;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    profile?: {
        firstName?: string;
        lastName?: string;
        avatar?: string;
        company?: string;
        title?: string;
    };
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface RegisterData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
}

export interface VerifyOTPData {
    phoneNumber: string;
    otp: string;
}

// API Responses
interface RegisterResponse {
    message: string;
    userId: string;
}

interface VerifyOTPResponse {
    user: User;
    tokens: AuthTokens;
}

interface ResendOTPResponse {
    message: string;
}

interface RefreshResponse {
    tokens: AuthTokens;
}

interface MeResponse {
    user: User;
}

/**
 * Auth API Service
 */
export const authApi = {
    /**
     * Register a new user and send OTP
     */
    register: (data: RegisterData) =>
        api.post<RegisterResponse>('/auth/register', data),

    /**
     * Resend OTP to phone number
     */
    resendOTP: (phoneNumber: string) =>
        api.post<ResendOTPResponse>('/auth/resend-otp', { phoneNumber }),

    /**
     * Request OTP for login (existing user only)
     */
    requestLoginOTP: (phoneNumber: string) =>
        api.post<ResendOTPResponse>('/auth/login-otp', { phoneNumber }),

    /**
     * Request OTP (can create new user - use for registration flow)
     */
    requestOTP: (phoneNumber: string) =>
        api.post<ResendOTPResponse>('/auth/request-otp', { phoneNumber }),

    /**
     * Verify OTP and complete login/registration
     */
    verifyOTP: (data: VerifyOTPData) =>
        api.post<VerifyOTPResponse>('/auth/verify-otp', data),

    /**
     * Refresh access token
     */
    refresh: (refreshToken: string) =>
        api.post<RefreshResponse>('/auth/refresh', { refreshToken }),

    /**
     * Get current authenticated user
     */
    getMe: (token: string) =>
        api.get<MeResponse>('/auth/me', token),

    /**
     * Logout user
     */
    logout: (token: string) =>
        api.post<null>('/auth/logout', {}, token),
};
