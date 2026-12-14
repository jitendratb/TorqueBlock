import React from 'react';
import { formatPrice } from '@/utils/formatPrice';

export default function PriceBreakdown({
    itemCount,
    originalTotal,
    subtotal,
    couponDiscount = 0,
    couponName,
    couponNote,
    deliveryCharge = 0,
    referralDelivery = false,
    className = '',
}) {
    const mrpTotal = Math.max(subtotal, originalTotal || 0);
    const productSavings = mrpTotal - subtotal;
    const total = Math.max(0, subtotal - couponDiscount) + deliveryCharge;
    const totalSavings = productSavings + couponDiscount;

    return (
        <div className={`rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 ${className}`}>
            <dl className="space-y-1.5 text-xs">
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
                <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">Delivery</dt>
                    <dd className="font-semibold tabular-nums text-zinc-200">
                        {deliveryCharge > 0
                            ? formatPrice(deliveryCharge)
                            : <span className="font-bold text-emerald-400">{referralDelivery ? 'Free with referral' : 'Free'}</span>}
                    </dd>
                </div>
                <div className="flex items-end justify-between border-t border-white/[0.06] pt-2.5">
                    <dt>
                        <span className="block text-xs font-black uppercase tracking-widest text-zinc-300">Total</span>
                        <span className="block text-[10px] text-zinc-500">Inclusive of all taxes</span>
                    </dt>
                    <dd className="text-lg font-black tabular-nums tracking-tight text-white">{formatPrice(total)}</dd>
                </div>
            </dl>
            {couponNote && (
                <p className="mt-2.5 rounded-lg border border-orange-500/20 bg-orange-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-orange-300">
                    {couponNote}
                </p>
            )}
            {totalSavings > 0 && (
                <p className="mt-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-center text-[11px] font-bold text-emerald-400">
                    You save {formatPrice(totalSavings)} on this order
                </p>
            )}
        </div>
    );
}
