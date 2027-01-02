"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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
import { sizeSlugFromIdentifier } from '@/lib/seo/urls';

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

const PairOptionCard = ({ size, target, product, fallbackImage, defaultQty, formatPrice, onAdd, onNavigate, unlock }) => {
    const qty = Math.max(1, Number(defaultQty) || 1);
    const { mrp, sale, percentOff } = getSizePricing(size);
    const buyable = isSizeBuyable(size);
    const image = getSizeImage(size) || fallbackImage;
    const productName = product?.productName || product?.name || 'Tyre';
    const brandName = product?.brand?.name;
    const tyreSlug = size.availableTyres?.identifier || product?.identifier;
    const sizeSlug = sizeSlugFromIdentifier(size.identifier, tyreSlug) || String(size.size || '').toLowerCase().replace(/[\s/]/g, '-');
    const productHref = tyreSlug ? `/tyres/${tyreSlug}${sizeSlug ? `/${sizeSlug}` : ''}` : '';

    return (
        <div
            aria-disabled={!buyable}
            className={`group relative flex w-full flex-col overflow-hidden rounded-xl border transition-colors duration-300 ${buyable
                ? 'border-white/15 bg-white/5 hover:border-orange-500/40 hover:bg-white/[0.08]'
                : 'cursor-not-allowed border-white/10 bg-white/[0.03] opacity-50 grayscale'
                }`}
        >
            <div className="flex flex-1 gap-2 p-1.5">
                <div className="relative w-[80px] h-[80px] shrink-0 self-stretch overflow-hidden rounded-lg bg-black/30 ring-1 ring-white/10">
                    <div className="absolute inset-0">
                        {image ? (
                            <Image src={image} alt={`${productName} ${size.size}`} fill sizes="80px" imageClassName="object-cover transition-transform duration-500 group-hover:scale-110" />
                        ) : (
                            <span className="absolute inset-0 grid place-items-center text-[8px] font-bold uppercase text-zinc-600">No Image</span>
                        )}
                    </div>
                    {percentOff > 0 && (
                        <span className="absolute left-0 top-0 rounded-br-md bg-emerald-500 px-1 py-0.5 text-[7px] font-black leading-none text-black">
                            {percentOff}% OFF
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 py-0.5">
                    <div className="flex min-w-0 flex-col">
                        {brandName && (
                            <p className="flex min-w-0 items-center gap-1 leading-none text-orange-500">
                                <RiSparkling2Fill className="shrink-0 text-[10px] drop-shadow-[0_0_6px_rgba(249,115,22,0.8)]" aria-hidden="true" />
                                <span className="truncate text-[9px] font-black uppercase tracking-[0.18em]">{brandName}</span>
                            </p>
                        )}
                        <h4 className="mt-1 truncate text-xs font-bold leading-none tracking-tight text-white md:text-[13px]">
                            {productHref ? (
                                <Link href={productHref} onClick={onNavigate} className="after:absolute after:inset-0 after:rounded-xl">
                                    {productName}
                                </Link>
                            ) : productName}
                        </h4>
                        <p className="mt-1.5 flex min-w-0 max-w-full items-center self-start overflow-hidden whitespace-nowrap rounded border border-white/10 bg-black/30 text-[9px] font-bold leading-none">
                            <span className="shrink-0 border-r border-white/10 bg-orange-500/15 px-1.5 py-[3px] uppercase tracking-wider text-orange-300">{target}</span>
                            <span className="truncate px-1.5 py-[3px] tabular-nums tracking-wide text-zinc-100">{size.size}</span>
                        </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        {sale > 0 ? (
                            <p className="flex min-w-0 items-baseline gap-1.5 overflow-hidden whitespace-nowrap leading-none">
                                <span className="text-sm font-black tracking-tight text-white">{formatPrice(sale)}</span>
                                {sale < mrp && (
                                    <span className="text-[9px] font-semibold text-zinc-500 line-through decoration-red-500/70">{formatPrice(mrp)}</span>
                                )}
                                {qty > 1 && <span className="text-[9px] font-bold text-zinc-400">× {qty}</span>}
                            </p>
                        ) : (
                            <span className="text-[10px] font-bold text-zinc-400">Price on request</span>
                        )}
                        <button
                            type="button"
                            disabled={!buyable}
                            onClick={() => onAdd(size, target, qty)}
                            aria-label={`Add ${qty} ${target} tyre ${size.size} to cart`}
                            className="relative z-10 flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 text-[9px] font-black uppercase tracking-wider text-white shadow-[0_2px_12px_rgba(249,115,22,0.35)] transition-all hover:from-orange-600 hover:to-amber-600 active:scale-95 disabled:cursor-not-allowed disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
                        >
                            {buyable ? (
                                <>
                                    <FaPlus className="text-[7px]" aria-hidden="true" />
                                    Add
                                </>
                            ) : size.availability === 'out_of_stock' ? 'Sold out' : 'Unavailable'}
                        </button>
                    </div>
                </div>
            </div>

            {unlock && (
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-dashed border-emerald-500/30 bg-emerald-500/[0.08] px-2 py-1">
                    <p className="flex items-center gap-1 text-[10px] font-bold leading-none text-emerald-400">
                        <IoTicketOutline className="shrink-0 text-xs" aria-hidden="true" />
                        <span>Unlocks <span className="text-emerald-300">{formatPrice(Math.round(unlock.amount))} off</span></span>
                    </p>
                    {unlock.coupon?.name && (
                        <span className="break-all rounded border border-dashed border-emerald-400/50 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none tracking-wider text-emerald-300">
                            {unlock.coupon.name}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default function CartPairSuggestion({ item, formatPrice, onAdd, onNavigate }) {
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
                {options.length > 1 && (
                    <span className="ml-auto shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-bold text-zinc-300">
                        {options.length} options
                    </span>
                )}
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
                        onNavigate={onNavigate}
                        unlock={unlocks.get(size._id)}
                    />
                )}
            />
        </div>
    );
}
