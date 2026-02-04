import { create } from 'zustand';
import { Contact } from '@/features/contacts/api/contactsApi';

interface ConnectModalState {
    isOpen: boolean;
    contact: Contact | null;
    openConnect: (contact: Contact) => void;
    closeConnect: () => void;
}

export const useConnectModalStore = create<ConnectModalState>((set) => ({
    isOpen: false,
    contact: null,
    openConnect: (contact) => set({ isOpen: true, contact }),
    closeConnect: () => set({ isOpen: false, contact: null }),
}));
