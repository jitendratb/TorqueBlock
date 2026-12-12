import React from 'react';
import { formatPrice } from '@/utils/formatPrice';

export default function StartingPrice({ price, sizeCount }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Starting From</p>
                    <p className="text-2xl font-black text-white">{price > 0 ? formatPrice(price) : 'Price on request'}</p>
                    <p className="text-[11px] text-zinc-400">Inclusive of all taxes</p>
                </div>
                {sizeCount > 0 && (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-zinc-200">
                        {sizeCount} {sizeCount === 1 ? 'size' : 'sizes'}
                    </span>
                )}
            </div>
        </div>
    );
}
