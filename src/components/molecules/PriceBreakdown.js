"use client";

import React, { useId, useState } from 'react';
import { IoChevronDown } from 'react-icons/io5';
import { formatPrice } from '@/utils/formatPrice';
import { WAIVED_FEES } from '@/config/fees';

export default function PriceBreakdown({
    itemCount,
    originalTotal,
    subtotal,
    couponDiscount = 0,
    couponName,
    couponNote,
    deliveryCharge = 0,
    freeDeliveryLabel = '',
    waivedDeliveryCharge = 0,
    className = '',
}) {
    const [isOpen, setIsOpen] = useState(false);
    const detailsId = useId();
    const mrpTotal = Math.max(subtotal, originalTotal || 0);
    const productSavings = mrpTotal - subtotal;
    const shippingSavings = deliveryCharge > 0 ? 0 : waivedDeliveryCharge;
    const total = Math.max(0, subtotal - couponDiscount) + deliveryCharge;
    const totalSavings = productSavings + couponDiscount + shippingSavings;

    return (
        <div className={`rounded-xl border transition-colors duration-300 ${isOpen ? 'border-white/10 bg-white/[0.04]' : 'border-white/[0.06] bg-white/[0.02]'} ${className}`}>
            <div
                id={detailsId}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
                <div className="min-h-0 overflow-hidden">
                    <dl className={`mx-3.5 space-y-1.5 border-b border-dashed border-white/10 pb-2.5 pt-3 text-xs transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'translate-y-0' : 'translate-y-2'}`}>
                        <div className="flex items-center justify-between">
                            <dt className="text-zinc-400">Items ({itemCount})</dt>
                            <dd className="font-semibold tabular-nums text-zinc-200">{formatPrice(mrpTotal)}</dd>
                        </div>
                        {productSavings > 0 && (
                            <div className="flex items-center justify-between">
                                <dt className="text-zinc-400">Product discount</dt>
                                <dd className="font-semibold tabular-nums text-emerald-400">-{formatPrice(productSavings)}</dd>
                            </div>
                        )}
                        {couponDiscount > 0 && (
                            <div className="flex items-center justify-between gap-2">
                                <dt className="min-w-0 truncate text-zinc-400">
                                    Coupon{couponName && <span className="ml-1 font-mono font-semibold text-emerald-400/80">({couponName})</span>}
                                </dt>
                                <dd className="shrink-0 font-semibold tabular-nums text-emerald-400">-{formatPrice(couponDiscount)}</dd>
                            </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                            <dt className="min-w-0 truncate text-zinc-400">Shipping Fee</dt>
                            {deliveryCharge > 0 ? (
                                <dd className="shrink-0 font-semibold tabular-nums text-zinc-200">{formatPrice(deliveryCharge)}</dd>
                            ) : (
                                <dd className="flex shrink-0 items-center gap-1.5 tabular-nums">
                                    {shippingSavings > 0 && (
                                        <span className="text-zinc-500 line-through decoration-red-500/60">{formatPrice(shippingSavings)}</span>
                                    )}
                                    <span className="font-bold text-emerald-400">{freeDeliveryLabel || 'Free'}</span>
                                </dd>
                            )}
                        </div>
                        {WAIVED_FEES.map(({ label, amount }) => (
                            <div key={label} className="flex items-center justify-between gap-2">
                                <dt className="min-w-0 truncate text-zinc-400">{label}</dt>
                                <dd className="flex shrink-0 items-center gap-1.5 tabular-nums">
                                    <span className="text-zinc-500 line-through decoration-red-500/60">{formatPrice(amount)}</span>
                                    <span className="font-bold text-emerald-400">{formatPrice(0)}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>

            <div className="relative flex items-center gap-2.5 px-3.5 py-2.5">
                <span className="min-w-0 flex-1">
                    <span className="block text-xs font-black uppercase tracking-widest text-zinc-300">Total</span>
                    <span className="block text-[10px] text-zinc-500">Inclusive of all taxes</span>
                </span>
                <span className="shrink-0 text-xl font-black tabular-nums tracking-tight text-white">{formatPrice(total)}</span>
                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    aria-expanded={isOpen}
                    aria-controls={detailsId}
                    aria-label="Price details"
                    className={`grid size-7 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-inset transition-[background-color,color,box-shadow] duration-300 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${isOpen
                        ? 'bg-orange-500 text-white shadow-[0_0_14px_rgba(249,115,22,0.35)] ring-orange-400'
                        : 'bg-orange-500/10 text-orange-400 ring-orange-500/25 hover:bg-orange-500/20 hover:text-orange-300'
                        }`}
                >
                    <IoChevronDown
                        aria-hidden="true"
                        className={`text-sm transition-[rotate] duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                    />
                </button>
            </div>

            {(couponNote || totalSavings > 0) && (
                <div className="space-y-2 px-3.5 pb-3">
                    {couponNote && (
                        <p className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-orange-300">
                            {couponNote}
                        </p>
                    )}
                    {totalSavings > 0 && (
                        <p className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-center text-[11px] font-bold text-emerald-400">
                            You save {formatPrice(totalSavings)} on this order
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
