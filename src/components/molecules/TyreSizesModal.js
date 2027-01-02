'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { FaXmark } from 'react-icons/fa6';
import { FaArrowRight } from 'react-icons/fa';
import { FiShoppingCart } from 'react-icons/fi';
import ProductGallery from '@/components/organisms/ProductGallery';
import Carousel from '@/components/organisms/Carousel';
import PriceSummary from '@/components/organisms/ShoppableVideo/PriceSummary';
import tyresService from '@/services/tyresService';
import useBodyScrollLock from '@/hooks/useBodyScrollLock';
import useCartStore from '@/stores/cartStore';
import { formatPrice } from '@/utils/formatPrice';
import { CARD_STATUS } from '@/components/organisms/ShoppableVideo/constants';
import BrandCategoryRow from '@/components/organisms/ShoppableVideo/BrandCategoryRow';
import { buildCartSelection, getSizeHref, getSizePricing, getTubeLabel, isSizeBuyable, sortFrontFirst, toImageUrls } from '@/utils/shoppableVideo';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const familyRequests = new Map();
const sizeRequests = new Map();

function cached(map, key, load) {
    if (!map.has(key)) {
        const request = load().then((value) => {
            if (!value) throw new Error('Not found');
            return value;
        });
        request.catch(() => map.delete(key));
        map.set(key, request);
    }
    return map.get(key);
}

const toSizeSlug = (size) => String(size?.size || '').toLowerCase().replace(/[\s/]/g, '-');

const loadFamily = (identifier) => cached(familyRequests, identifier, () => tyresService.getTyreBySlug(identifier));

const loadSize = (familyId, size) => {
    const key = `${familyId}-${toSizeSlug(size)}`;
    return cached(sizeRequests, key, () => tyresService.getTyreBySize(key));
};

function SizeCarousel({ sizes, selectedId, details, onSelect }) {
    const activeIndex = sizes.findIndex((size) => size._id === selectedId);

    return (
        <div className="min-w-0">
            <p className="pb-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300">
                Choose size {sizes.length}
            </p>
            <div role="radiogroup" aria-label="Choose size" className="px-2">
                <Carousel
                    items={sizes}
                    itemWidth="w-[132px] md:w-[112px]"
                    gap={8}
                    showArrows={true}
                    showDots={false}
                    arrowSize={10}
                    leftArrowClassName="-left-2 p-1"
                    rightArrowClassName="-right-2 p-1"
                    activeIndex={activeIndex >= 0 ? activeIndex : undefined}
                    className="w-full"
                    renderItem={(size) => {
                        const active = size._id === selectedId;
                        const { sale } = getSizePricing(details[size._id] || size);
                        return (
                            <button
                                key={size._id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => onSelect(size._id)}
                                className={`flex h-[52px] w-full cursor-pointer flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition ${active ? 'border-orange-500 bg-orange-500/15 ring-1 ring-orange-500/40' : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'}`}
                            >
                                <span className="whitespace-nowrap text-[13px] font-black tracking-tight text-white">{size.size}</span>
                                <span className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold">
                                    {size.position && <span className="uppercase tracking-wider text-zinc-200">{size.position}</span>}
                                    {sale > 0 && <span className="text-orange-400">{formatPrice(sale)}</span>}
                                </span>
                            </button>
                        );
                    }}
                />
            </div>
        </div>
    );
}

function SizeDetails({ selected, full, onAddToCart, onNavigate }) {
    const view = full || selected;
    const status = CARD_STATUS[view.availability];
    const buyable = Boolean(full) && isSizeBuyable(full);
    const href = full ? getSizeHref(full) : null;
    const title = view.hero?.title || view.size;
    const specs = [
        { label: 'Size', value: view.size },
        { label: 'Position', value: view.position },
        { label: 'Load index', value: full?.loadIndex },
        { label: 'Speed rating', value: full?.speedIndex },
    ].filter((spec) => spec.value);

    return (
        <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.07] p-3 md:gap-4 md:p-4">
            <div className="border-b border-white/10 pb-3">
                <p className="text-[14px] font-black leading-snug tracking-tight text-white md:text-sm">{title}</p>
            </div>
            <PriceSummary selected={view} />

            <dl className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {specs.map((spec, index) => (
                    <div
                        key={spec.label}
                        className={`rounded-xl border border-white/10 bg-white/[0.07] px-3 py-2.5 ${index === specs.length - 1 && specs.length % 2 !== 0 ? 'col-span-1' : ''}`}
                    >
                        <dt className="text-[8px] font-black uppercase tracking-[0.15em] text-zinc-400">{spec.label}</dt>
                        <dd className="mt-1 truncate text-[13px] font-black text-white">{spec.value}</dd>
                    </div>
                ))}
            </dl>

            <div className="flex gap-2 max-md:sticky">
                <button
                    type="button"
                    onClick={onAddToCart}
                    disabled={!buyable}
                    className="flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-500 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_18px_rgba(249,115,22,0.3)] transition-all hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-400 disabled:shadow-none sm:h-11 flex-1"
                >
                    <FiShoppingCart aria-hidden="true" className="text-sm" />
                    {!full ? 'Loading…' : buyable ? 'Add to cart' : status?.label || 'Unavailable'}
                </button>
                {href && (
                    <Link
                        href={href}
                        onClick={onNavigate}
                        className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-xs font-black uppercase tracking-wider text-white transition-all hover:border-orange-500/60 hover:bg-white/10 hover:text-orange-400 active:scale-[0.99] h-11 flex-1"
                    >
                        View Details
                        <FaArrowRight aria-hidden="true" className="text-[10px]" />
                    </Link>
                )}
            </div>
        </div>
    );
}

export default function TyreSizesModal({ family, image, onClose }) {
    const [familyState, setFamilyState] = useState({ status: 'loading', detail: null, sizes: [] });
    const [selectedId, setSelectedId] = useState(null);
    const [details, setDetails] = useState({});
    const addToCart = useCartStore((state) => state.addToCart);
    const dialogRef = useRef(null);
    const closeRef = useRef(null);
    const titleId = useId();

    useBodyScrollLock(true);

    useEffect(() => {
        let active = true;
        loadFamily(family.identifier)
            .then((detail) => {
                if (!active) return;
                const merged = { ...family, ...detail };
                const sizes = sortFrontFirst(
                    (Array.isArray(detail.sizesIds) ? detail.sizesIds : [])
                        .filter((size) => size?.size)
                        .map((size) => ({ ...size, availableTyres: merged }))
                );
                setFamilyState({ status: 'ready', detail: merged, sizes });
                setSelectedId(sizes[0]?._id ?? null);
            })
            .catch(() => active && setFamilyState({ status: 'error', detail: null, sizes: [] }));
        return () => {
            active = false;
        };
    }, [family]);

    const selected = familyState.sizes.find((size) => size._id === selectedId) || null;
    const full = selectedId ? details[selectedId] : null;

    useEffect(() => {
        if (!selected || details[selected._id]) return;
        let active = true;
        loadSize(family.identifier, selected)
            .then((data) => active && setDetails((prev) => ({ ...prev, [selected._id]: data })))
            .catch(() => { });
        return () => {
            active = false;
        };
    }, [family.identifier, selected, details]);

    useEffect(() => {
        const previousFocus = document.activeElement;
        closeRef.current?.focus({ preventScroll: true });
        return () => previousFocus?.focus?.({ preventScroll: true });
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            const focus = document.activeElement;
            if (dialogRef.current && focus && focus !== document.body && !dialogRef.current.contains(focus)) return;
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            if (e.key !== 'Tab' || !dialogRef.current) return;
            const nodes = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((node) => node.offsetParent !== null);
            if (!nodes.length) return;
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [onClose]);

    const selectSize = (id) => {
        setSelectedId(id);
    };

    const handleAddToCart = () => {
        if (!full || !isSizeBuyable(full)) return;
        const { front, rear, generic } = buildCartSelection([full]);
        onClose();
        addToCart(full.availableTyres, front, rear, generic, true);
    };

    const { status, detail, sizes } = familyState;
    const name = family?.productName || 'Tyre';
    const brand = family?.brand?.name;
    const category = family?.categoryId?.name;
    const sizeImages = toImageUrls(full?.sizeSpecificImages).length ? toImageUrls(full?.sizeSpecificImages) : toImageUrls(selected?.sizeSpecificImages);
    const familyImages = toImageUrls(detail?.productImages).length ? toImageUrls(detail?.productImages) : toImageUrls(image);
    const images = sizeImages.length ? sizeImages : familyImages;
    const familyHref = family?.identifier ? `/tyres/${family.identifier}` : null;

    return createPortal(
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[130] flex justify-center items-center p-2"
        >
            <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-[fadeIn_0.2s_ease-out] bg-white/10 backdrop-blur-sm" />

            <div className="relative z-10 flex max-h-[94dvh] w-full animate-[fadeInUp_0.3s_ease-out] flex-col overflow-hidden border border-white/10 bg-white/10 backdrop-blur-3xl sm:max-h-[88vh] sm:max-w-4xl rounded-xl motion-reduce:animate-none p-4">
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close sizes"
                    className="absolute right-3 top-3 z-30 grid cursor-pointer place-items-center border border-white/15 bg-white/10 text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:rotate-90 hover:bg-orange-500 h-9 w-9 rounded-xl"
                >
                    <FaXmark className="text-base" />
                </button>

                <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-4 ">
                    <div className="relative h-[332px] shrink-0 md:flex md:h-auto md:flex-col md:justify-center">
                        {status === 'loading' ? (
                            <div aria-hidden="true" className="h-[260px] w-full animate-pulse border-b border-white/10 md:h-[380px] md:rounded-2xl md:border" />
                        ) : (
                            images.length > 0 ? (
                                <ProductGallery key={selectedId || 'family'} images={images} alt={selected?.hero?.title || name} className="h-[260px] w-full md:h-[380px]" />
                            ) : (
                                <div className="grid h-[260px] place-items-center border-b border-white/10 text-xs font-medium text-zinc-500 md:h-[380px] md:rounded-2xl md:border">No image</div>
                            )
                        )}
                    </div>

                    <div className="flex min-w-0 flex-col gap-3  md:gap-2 md:px-0 md:pb-0">
                        <div className="flex flex-col gap-1 px-1 md:px-0">
                            <BrandCategoryRow brand={brand} category={category} />
                            <h2 id={titleId} className="mt-0.5 text-[22px] font-black leading-tight tracking-tight text-white md:text-2xl">{name}</h2>
                        </div>

                        {status === 'loading' && (
                            <div aria-busy="true" aria-label="Loading sizes" className="space-y-3">
                                <div className="flex gap-2">
                                    {Array.from({ length: 3 }).map((_, i) => (
                                        <div key={i} className="h-[52px] w-28 animate-pulse rounded-xl border border-white/10 bg-white/5" />
                                    ))}
                                </div>
                                <div className="h-56 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
                            </div>
                        )}

                        {status === 'ready' && sizes.length > 0 && selected && (
                            <>
                                <SizeCarousel sizes={sizes} selectedId={selectedId} details={details} onSelect={selectSize} />
                                <SizeDetails selected={selected} full={full} onAddToCart={handleAddToCart} onNavigate={onClose} />
                            </>
                        )}

                        {status === 'ready' && sizes.length === 0 && (
                            <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center text-sm text-zinc-400">No sizes are listed for this tyre yet.</p>
                        )}

                        {status === 'error' && (
                            <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center text-sm text-zinc-400">We couldn’t load the sizes. Open the tyre page to see them.</p>
                        )}

                        {familyHref && (
                            <Link
                                href={familyHref}
                                onClick={onClose}
                                className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-zinc-400 transition-colors hover:text-orange-400"
                            >
                                Explore {name}
                                <FaArrowRight aria-hidden="true" className="text-[9px]" />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
