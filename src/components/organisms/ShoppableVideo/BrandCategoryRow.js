import React from 'react';
import { RiSparkling2Fill } from 'react-icons/ri';

export default function BrandCategoryRow({ brand, category }) {
    if (!brand && !category) return null;
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            {brand && (
                <span className="flex shrink-0 items-center gap-1.5">
                    <RiSparkling2Fill size={14} className="text-orange-400 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]" aria-hidden="true" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-400 lg:text-xs">{brand}</span>
                </span>
            )}
            {brand && category && (
                <span className="h-3.5 w-px shrink-0 bg-white/25" aria-hidden="true" />
            )}
            {category && (
                <span className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 lg:text-xs">{category}</span>
            )}
        </div>
    );
}
