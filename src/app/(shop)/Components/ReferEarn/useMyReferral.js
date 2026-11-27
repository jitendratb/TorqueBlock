import { useCallback, useEffect, useSyncExternalStore } from 'react';
import useAuthStore from '@/stores/authStore';
import useReferralStore from '@/stores/referralStore';

const subscribeNoop = () => () => {};

export default function useMyReferral() {
    const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const referral = useReferralStore((state) => state.referral);
    const error = useReferralStore((state) => state.error);
    const fetchReferral = useReferralStore((state) => state.fetchReferral);
    const clearReferral = useReferralStore((state) => state.clearReferral);

    useEffect(() => {
        if (isAuthenticated) fetchReferral();
        else clearReferral();
    }, [isAuthenticated, fetchReferral, clearReferral]);

    const retry = useCallback(() => fetchReferral({ force: true }), [fetchReferral]);

    let status = 'loading';
    if (!isClient) status = 'pending';
    else if (!isAuthenticated) status = 'guest';
    else if (referral) status = 'ready';
    else if (error) status = 'error';

    return { status, referral, error, retry };
}
