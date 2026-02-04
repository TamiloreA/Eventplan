import { create } from 'zustand';

interface Toast {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info';
    duration?: number;
}

interface ToastState {
    toast: Toast | null;
    showToast: (message: string, type?: 'success' | 'error' | 'info', duration?: number) => void;
    hideToast: () => void;
}

export const useToast = create<ToastState>((set) => ({
    toast: null,

    showToast: (message, type = 'success', duration = 3000) => {
        set({
            toast: {
                id: Date.now().toString(),
                message,
                type,
                duration,
            },
        });
    },

    hideToast: () => {
        set({ toast: null });
    },
}));

// Convenience functions for direct use
export const toast = {
    success: (message: string, duration?: number) =>
        useToast.getState().showToast(message, 'success', duration),
    error: (message: string, duration?: number) =>
        useToast.getState().showToast(message, 'error', duration),
    info: (message: string, duration?: number) =>
        useToast.getState().showToast(message, 'info', duration),
};
