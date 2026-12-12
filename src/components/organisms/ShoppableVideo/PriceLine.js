import React from 'react';
import { formatPrice } from '@/utils/formatPrice';
import { getSizePricing } from '@/utils/shoppableVideo';

export default function PriceLine({ size, compact }) {
    const { mrp, sale, percentOff } = getSizePricing(size);
    if (!sale) return null;
    return (
        <p className="flex flex-wrap items-baseline gap-x-2">
            <span className={`font-black text-white ${compact ? 'text-base' : 'text-2xl'}`}>{formatPrice(sale)}</span>
            {percentOff > 0 && (
                <>
                    <span className={`text-zinc-500 line-through ${compact ? 'text-xs' : 'text-sm'}`}>{formatPrice(mrp)}</span>
                    <span className={`font-black text-emerald-400 ${compact ? 'text-xs' : 'text-sm'}`}>{percentOff}% off</span>
                </>
            )}
        </p>
    );
}
