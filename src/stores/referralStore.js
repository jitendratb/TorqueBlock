import { create } from 'zustand';
import referralService from '@/services/referralService';

const FALLBACK_ERROR = "We couldn't load your referral details.";

let latestRequest = 0;

const useReferralStore = create((set, get) => ({
    referral: null,
    loading: false,
    error: null,

    fetchReferral: async ({ force = false } = {}) => {
        const { loading, referral } = get();
        if (!force && (loading || referral)) return;

        const request = ++latestRequest;
        set({ loading: true, error: null });
        try {
            const res = await referralService.getMyReferral();
            if (request !== latestRequest) return;
            if (res?.success && res.data) {
                set({ referral: res.data, loading: false });
            } else {
                set({ loading: false, error: res?.message || FALLBACK_ERROR });
            }
        } catch (error) {
            if (request !== latestRequest) return;
            set({ loading: false, error: error?.response?.data?.message || FALLBACK_ERROR });
        }
    },

    requestWithdrawal: async (payload) => {
        try {
            return await referralService.requestWithdrawal(payload);
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Could not request the withdrawal. Please try again.' };
        } finally {
            get().fetchReferral({ force: true });
        }
    },

    clearReferral: () => {
        latestRequest++;
        set({ referral: null, loading: false, error: null });
    },
}));

export default useReferralStore;
