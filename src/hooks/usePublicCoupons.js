'use client';

import { useEffect, useState } from 'react';
import couponService from '@/services/couponService';

const CACHE_MS = 60 * 1000;
let cache = null;

const loadPublicCoupons = () => {
    if (!cache || Date.now() - cache.at > CACHE_MS) {
        cache = {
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
    const [coupons, setCoupons] = useState([]);

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        loadPublicCoupons().then((list) => {
            if (active) setCoupons(list);
        });
        return () => { active = false; };
    }, [enabled]);

    return coupons;
}
