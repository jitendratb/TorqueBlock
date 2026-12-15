'use client';

import { useEffect, useState } from 'react';
import couponService from '@/services/couponService';
import useAuthStore from '@/stores/authStore';

const CACHE_MS = 60 * 1000;
let cache = null;

const loadPublicCoupons = (token) => {
    if (!cache || cache.token !== token || Date.now() - cache.at > CACHE_MS) {
        cache = {
            token,
            at: Date.now(),
            promise: couponService.getPublicCoupons()
                .then((list) => (Array.isArray(list) ? list : []))
                .catch(() => {
                    cache = null;
                    return [];
                }),
        };
    }
    return cache.promise;
};

export default function usePublicCoupons(enabled = true) {
    const token = useAuthStore((state) => state.token);
    const [coupons, setCoupons] = useState([]);

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        loadPublicCoupons(token).then((list) => {
            if (active) setCoupons(list);
        });
        return () => { active = false; };
    }, [enabled, token]);

    return coupons;
}
