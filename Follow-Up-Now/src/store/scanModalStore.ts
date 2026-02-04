import { create } from 'zustand';

interface ScanModalState {
    isVisible: boolean;
    showScanModal: () => void;
    hideScanModal: () => void;
}

export const useScanModal = create<ScanModalState>((set) => ({
    isVisible: false,
    showScanModal: () => set({ isVisible: true }),
    hideScanModal: () => set({ isVisible: false }),
}));
