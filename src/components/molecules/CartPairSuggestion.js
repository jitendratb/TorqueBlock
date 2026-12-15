"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { FaMotorcycle } from 'react-icons/fa';
import { FaPlus } from 'react-icons/fa6';
import { IoTicketOutline } from 'react-icons/io5';
import { RiSparkling2Fill } from 'react-icons/ri';
import Image from '@/components/molecules/CustomImage';
import Carousel from '@/components/organisms/Carousel';
import tyresService from '@/services/tyresService';
import useCartStore from '@/stores/cartStore';
import usePublicCoupons from '@/hooks/usePublicCoupons';
import { getBestUnlock, toPairCartLine } from '@/utils/couponNudge';
import { getSizeImage, getSizePricing, isSizeBuyable } from '@/utils/shoppableVideo';

const sizeCache = new Map();
const NO_OPTIONS = [];

const fetchSize = (id) => {
    if (!sizeCache.has(id)) {
        sizeCache.set(id, tyresService.getTyreBySize(id).then((size) => {
            if (!size?._id) sizeCache.delete(id);
            return size?._id ? size : null;
        }));
    }
    return sizeCache.get(id);
};

const loadPairOptions = async (sizeId) => {
    const size = await fetchSize(sizeId);
    const opposite = (size?.oppositeSizes || []).filter((s) => s?._id && s.isActive !== false);
    const full = await Promise.all(opposite.map((s) => fetchSize(s._id).then((doc) => doc || s)));
    return full.sort((a, b) => Number(isSizeBuyable(b)) - Number(isSizeBuyable(a)));
};

const PairOptionCard = ({ size, target, product, fallbackImage, defaultQty, formatPrice, onAdd, unlock }) => {
    const qty = Math.max(1, Number(defaultQty) || 1);
    const { mrp, sale, percentOff } = getSizePricing(size);
    const buyable = isSizeBuyable(size);
    const image = getSizeImage(size) || fallbackImage;
    const productName = product?.productName || product?.name || 'Tyre';
    const brandName = product?.brand?.name;

    return (
        <div
            aria-disabled={!buyable}
            className={`group flex w-full items-stretch gap-3 rounded-xl border p-2 transition-all duration-300 ${buyable
                ? 'border-white/15 bg-white/5 hover:border-orange-500/30 hover:bg-white/10'
                : 'cursor-not-allowed border-white/10 bg-white/[0.03] opacity-50 grayscale'
                }`}
        >
            <div className="relative w-[72px] shrink-0 self-stretch overflow-hidden rounded-lg border border-white/10 bg-black/20">
                <div className="absolute inset-0">
                    {image ? (
                        <Image src={image} alt={`${productName} ${size.size}`} fill sizes="96px" imageClassName="object-cover transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                        <span className="absolute inset-0 grid place-items-center text-[8px] font-bold uppercase text-zinc-600">No Image</span>
                    )}
                </div>
            </div>

            <div className="flex min-h-[72px] min-w-0 flex-1 flex-col justify-between gap-1">
                <div className="min-w-0">
                    <div className="mb-0.5 flex min-w-0 items-center gap-1.5">
                        {brandName && (
                            <span className="flex min-w-0 items-center gap-1 text-orange-500">
                                <RiSparkling2Fill className="shrink-0 text-[11px] drop-shadow-[0_0_6px_rgba(249,115,22,0.8)]" aria-hidden="true" />
                                <span className="truncate text-[9px] font-black uppercase tracking-widest">{brandName}</span>
                            </span>
                        )}

                            <span className="bg-orange-500/15 px-1.5 rounded-sm border border-orange-500/20 py-0.5 text-[8px] tracking-wider text-orange-300 font-bold">{target}</span>
                            <span className="bg-white/15 border border-white/20 px-1.5 py-0.5 rounded-sm text-[9px] tabular-nums tracking-wide text-zinc-100 font-bold">{size.size}</span>
                    
                    </div>
                    <h4 className="truncate text-xs md:text-sm font-bold leading-tight tracking-tight text-white">{productName}</h4>

                    {unlock && (
                        <p className="flex min-w-0 items-center gap-1 text-[10px] font-bold leading-tight text-emerald-400">
                            <IoTicketOutline className="shrink-0 text-xs" aria-hidden="true" />
                            <span className="shrink-0">Unlocks {formatPrice(Math.round(unlock.amount))} off</span>
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                        {sale > 0 ? (
                            <>
                                <span className="text-sm font-black tracking-tight text-white">{formatPrice(sale)}</span>
                                {sale < mrp && (
                                    <span className="text-[9px] font-semibold text-zinc-500 line-through decoration-red-500/70">{formatPrice(mrp)}</span>
                                )}
                                {percentOff > 0 && <span className="text-[9px] font-bold text-emerald-400">{percentOff}% off</span>}
                                {qty > 1 && <span className="text-[9px] font-bold text-zinc-400">× {qty}</span>}
                            </>
                        ) : (
                            <span className="text-[10px] font-bold text-zinc-400">Price on request</span>
                        )}
                    </div>
                    <button
                        type="button"
                        disabled={!buyable}
                        onClick={() => onAdd(size, target, qty)}
                        aria-label={`Add ${qty} ${target} tyre ${size.size} to cart`}
                        className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-orange-500 px-3 text-[10px] font-black uppercase tracking-wider text-white shadow-[0_0_14px_rgba(249,115,22,0.3)] transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
                    >
                        <FaPlus className="text-[8px]" aria-hidden="true" />
                        Add
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function CartPairSuggestion({ item, formatPrice, onAdd }) {
    const base = item.selectedFront || item.selectedRear;
    const baseId = base?._id;
    const target = item.selectedFront ? 'Rear' : 'Front';
    const [result, setResult] = useState({ id: null, options: [] });

    useEffect(() => {
        if (!baseId) return;
        let cancelled = false;
        loadPairOptions(baseId).then((options) => {
            if (!cancelled) setResult({ id: baseId, options });
        });
        return () => { cancelled = true; };
    }, [baseId]);

    const options = result.id === baseId ? result.options : NO_OPTIONS;
    const cart = useCartStore((state) => state.cart);
    const coupons = usePublicCoupons();
    const quantity = item.quantity || 1;
    const unlocks = useMemo(() => {
        const map = new Map();
        if (!coupons.length || !cart?.length) return map;
        options.forEach((size) => {
            if (!isSizeBuyable(size)) return;
            const unlock = getBestUnlock(cart, [...cart, toPairCartLine(item.product, size, target, quantity)], coupons);
            if (unlock) map.set(size._id, unlock);
        });
        return map;
    }, [options, cart, coupons, item.product, target, quantity]);
    const bestUnlock = [...unlocks.values()].reduce((best, unlock) => (!best || unlock.amount > best.amount ? unlock : best), null);
    if (!options.length) return null;

    const fallbackImage = item.product?.productImages?.[0] || '';

    return (
        <div className="isolate mt-2 rounded-xl border border-orange-500/25 bg-gradient-to-br from-orange-500/[0.12] via-orange-500/[0.04] to-transparent p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-orange-500/25 to-orange-600/5 shadow-[0_0_14px_rgba(249,115,22,0.2)] ring-1 ring-orange-500/30">
                    <FaMotorcycle className="text-sm text-orange-400" />
                </span>
                <div className="min-w-0">
                    <p className="bg-gradient-to-r from-orange-300 to-amber-400 bg-clip-text text-[10px] md:text-[11px] font-black uppercase tracking-[0.18em] text-transparent">
                        Complete Your Pair
                    </p>
                    <p className="truncate text-[10px] md:text-[11px] font-medium text-zinc-400">
                        Add a matching <span className="font-bold text-zinc-200">{target.toLowerCase()}</span> tyre
                    </p>
                </div>
            </div>
            <Carousel
                items={options}
                itemWidth={options.length > 1 ? "w-[92%]" : "w-full"}
                gap={8}
                showArrows={options.length > 1}
                showDots={false}
                arrowSize={10}
                leftArrowClassName="-left-2 p-1"
                rightArrowClassName="-right-2 p-1"
                className="mt-2 w-full"
                renderItem={(size) => (
                    <PairOptionCard
                        key={size._id}
                        size={size}
                        target={target}
                        product={item.product}
                        fallbackImage={fallbackImage}
                        defaultQty={item.quantity || 1}
                        formatPrice={formatPrice}
                        onAdd={(picked, position, qty) => onAdd(item.product, picked, position, qty)}
                        unlock={unlocks.get(size._id)}
                    />
                )}
            />
        </div>
    );
}
