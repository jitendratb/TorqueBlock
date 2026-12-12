'use client';

import { useEffect } from 'react';

export default function useBodyScrollLock(active = true) {
    useEffect(() => {
        if (!active) return;
        const locks = parseInt(document.body.dataset.scrollLocks || '0', 10);
        if (locks === 0) document.body.style.overflow = 'hidden';
        document.body.dataset.scrollLocks = String(locks + 1);
        return () => {
            const remaining = Math.max(0, parseInt(document.body.dataset.scrollLocks || '0', 10) - 1);
            document.body.dataset.scrollLocks = String(remaining);
            if (remaining === 0) document.body.style.overflow = '';
        };
    }, [active]);
}
