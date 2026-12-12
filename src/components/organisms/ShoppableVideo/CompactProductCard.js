import React from 'react';
import Link from 'next/link';
import { FiChevronRight } from 'react-icons/fi';
import CustomImage from '@/components/molecules/CustomImage';
import { formatPrice } from '@/utils/formatPrice';
import { getSizePricing } from '@/utils/shoppableVideo';
import PriceLine from './PriceLine';

export default function CompactProductCard({ selected, paired, title, image, href, subtitle, fromPrice, onClose, children }) {
    const setTotal = getSizePricing(selected).sale + (paired ? getSizePricing(paired).sale : 0);

    const productRow = (
        <>
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1">
                <CustomImage src={image} alt={title || 'Tyre'} fill sizes="56px" imageClassName="object-contain" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-white">{title}</p>
                <p className="truncate text-[11px] font-semibold text-zinc-300">{subtitle ?? [selected.size, selected.position].filter(Boolean).join(' · ')}</p>
                {paired ? (
                    <p className="flex items-baseline gap-1.5">
                        <span className="text-base font-black text-white">{formatPrice(setTotal)}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Set of 2</span>
                    </p>
                ) : fromPrice > 0 ? (
                    <p className="flex items-baseline gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">From</span>
                        <span className="text-base font-black text-white">{formatPrice(fromPrice)}</span>
                    </p>
                ) : (
                    <PriceLine size={selected} compact />
                )}
            </div>
        </>
    );

    return (
        <div data-swipe-ignore className="space-y-2.5 rounded-2xl border border-white/10 bg-black/60 p-3 backdrop-blur-xl">
            {href ? (
                <Link href={href} onClick={onClose} className="flex items-center gap-3">
                    {productRow}
                    <FiChevronRight aria-hidden="true" className="shrink-0 text-lg text-zinc-400" />
                </Link>
            ) : (
                <div className="flex items-center gap-3">{productRow}</div>
            )}
            {children}
        </div>
    );
}
