import { create } from 'zustand';
import { contactsApi, ContactInsight } from '@/features/contacts/api/contactsApi';

interface InsightsState {
    insights: ContactInsight[];
    loading: boolean;
    error: string | null;
    lastFetched: number | null;

    fetchInsights: (force?: boolean) => Promise<void>;
    clearInsights: () => void;
}

const STALE_TIME = 5 * 60 * 1000; // 5 minutes

export const useInsightsStore = create<InsightsState>((set, get) => ({
    insights: [],
    loading: false,
    error: null,
    lastFetched: null,

    fetchInsights: async (force = false) => {
        const { lastFetched, loading } = get();

        // Don't refetch if already loading
        if (loading) return;

        // Don't refetch if data is fresh (unless forced)
        if (!force && lastFetched && Date.now() - lastFetched < STALE_TIME) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const response = await contactsApi.getInsights(10);
            if (response.success && response.data?.insights) {
                set({
                    insights: response.data.insights,
                    lastFetched: Date.now(),
                    loading: false,
                });
            } else {
                set({
                    error: response.message || 'Failed to load insights',
                    loading: false,
                });
            }
        } catch (err) {
            console.error('Error fetching insights:', err);
            set({
                error: 'Failed to load insights',
                loading: false,
            });
        }
    },

    clearInsights: () => {
        set({ insights: [], lastFetched: null, error: null });
    },
}));
