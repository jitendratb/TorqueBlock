'use client';

import { useCallback, useRef } from 'react';

export default function useSwipe({ onNext, onPrev, ignoreSelector = '[data-swipe-ignore]', minX = 50, minY = 70 }) {
    const startRef = useRef(null);

    const onTouchStart = useCallback((e) => {
        if (ignoreSelector && e.target.closest?.(ignoreSelector)) {
            startRef.current = null;
            return;
        }
        const touch = e.touches[0];
        startRef.current = { x: touch.clientX, y: touch.clientY };
    }, [ignoreSelector]);

    const onTouchEnd = useCallback((e) => {
        const start = startRef.current;
        startRef.current = null;
        if (!start) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        if (Math.abs(dx) > minX && Math.abs(dx) > Math.abs(dy) * 1.5) {
            if (dx < 0) onNext?.();
            else onPrev?.();
        } else if (Math.abs(dy) > minY && Math.abs(dy) > Math.abs(dx) * 1.5) {
            if (dy < 0) onNext?.();
            else onPrev?.();
        }
    }, [onNext, onPrev, minX, minY]);

    return { onTouchStart, onTouchEnd };
}
