import React from 'react';
import Link from 'next/link';
import { FaArrowRight, FaMotorcycle, FaShieldAlt } from 'react-icons/fa';
import { FiShoppingCart } from 'react-icons/fi';
import { formatPrice } from '@/utils/formatPrice';
import { getSizeHref, getSizePricing, getSizeTitle } from '@/utils/shoppableVideo';
import { CARD_STATUS } from './constants';

export default function AvailableSizeCard({ size, onAddToCart, onClose }) {
    const { mrp, sale, percentOff } = getSizePricing(size);
    const status = CARD_STATUS[size.availability];
    const href = getSizeHref(size);

    return (
        <div className="flex w-full flex-col rounded-2xl border border-white/10 bg-white/5 p-2 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.08]">
            <div className="flex w-full items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-sm font-black tracking-tight text-white">{size.size}</span>
                {size.position && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/40 bg-white/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white/85">
                        <FaMotorcycle className="text-[10px]" aria-hidden="true" />
                        {size.position}
                    </span>
                )}
            </div>

            {status && (
                <span className={`mt-0.5 flex min-w-0 items-center gap-1 text-[9px] font-bold uppercase tracking-wider ${status.text}`}>
                    <FaShieldAlt className="shrink-0 text-[8px]" aria-hidden="true" />
                    <span className="truncate">{status.label}</span>
                </span>
            )}

            <div className="mt-1.5 flex w-full items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                <span className="flex min-w-0 items-baseline gap-1.5">
                    <span className="shrink-0 text-sm font-black text-orange-400">{sale > 0 ? formatPrice(sale) : 'On request'}</span>
                    {percentOff > 0 && (
                        <span className="flex min-w-0 items-baseline gap-1 truncate text-[10px]">
                            <span className="font-semibold text-zinc-500 line-through decoration-red-500/60">{formatPrice(mrp)}</span>
                            <span className="font-bold text-emerald-400">{percentOff}% off</span>
                        </span>
                    )}
                </span>
                {href && (
                    <Link
                        href={href}
                        onClick={onClose}
                        aria-label={`View ${getSizeTitle(size)}`}
                        className="group/view inline-flex shrink-0 items-center gap-1 rounded-md border border-orange-500/40 bg-orange-500/10 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-orange-400 transition-all hover:border-orange-500/70 hover:bg-orange-500/20 hover:text-orange-300"
                    >
                        View
                        <FaArrowRight className="text-[8px] transition-transform group-hover/view:translate-x-0.5" aria-hidden="true" />
                    </Link>
                )}
            </div>

            {onAddToCart && (
                <button
                    type="button"
                    onClick={() => onAddToCart(size)}
                    aria-label={`Add ${getSizeTitle(size)} to cart`}
                    className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-orange-500 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-[0_0_16px_rgba(249,115,22,0.3)] transition-colors hover:bg-orange-600"
                >
                    <FiShoppingCart className="text-xs" aria-hidden="true" />
                    Add to Cart
                </button>
            )}
        </div>
    );
}
