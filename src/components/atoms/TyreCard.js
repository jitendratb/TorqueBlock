'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from "@/components/molecules/CustomImage";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiCheckCircle, FiClock, FiXCircle, FiTag, FiMaximize2, FiBell, FiShoppingCart, FiCheck } from "react-icons/fi";
import Frost from '@/components/atoms/Frost';
import useCartStore from '@/stores/cartStore';
import { buildCartSelection, isSizeBuyable } from '@/utils/shoppableVideo';
import useAuthStore from '@/stores/authStore';
import useUiStore from '@/stores/uiStore';
import { useToast } from '@/context/ToastContext';
import { notifyService } from '@/services/notifyService';

const subscribeNothing = () => () => {};

const NOTIFIED_KEY = 'notified-tyre-sizes';
const notifiedListeners = new Set();
let notifiedCache = { raw: undefined, value: {} };

const readNotified = () => {
    let raw = null;
    try {
        raw = localStorage.getItem(NOTIFIED_KEY);
    } catch {
        return notifiedCache.value;
    }
    if (raw !== notifiedCache.raw) {
        let value = {};
        try {
            value = JSON.parse(raw || '{}') || {};
        } catch {
            value = {};
        }
        notifiedCache = { raw, value };
    }
    return notifiedCache.value;
};

const subscribeNotified = (listener) => {
    notifiedListeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
        notifiedListeners.delete(listener);
        window.removeEventListener('storage', listener);
    };
};

const rememberNotified = (userId, sizeId) => {
    if (!userId || !sizeId) return;
    const all = readNotified();
    const ids = new Set(all[userId] || []);
    ids.add(String(sizeId));
    try {
        localStorage.setItem(NOTIFIED_KEY, JSON.stringify({ ...all, [userId]: [...ids] }));
    } catch {
        return;
    }
    notifiedListeners.forEach((listener) => listener());
};

export default function ProductCard({ product, tyre, className, opposteProductId }) {
    const router = useRouter();
    const addToCart = useCartStore((state) => state.addToCart);
    const setCartOpen = useCartStore((state) => state.setSliderOpen);
    const cartItem = useCartStore((state) => state.cart.find((item) => [item.selectedFront, item.selectedRear, item.selectedGeneric].some((size) => size?._id && size._id === product?._id)));
    const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);
    const quantityInCart = isClient ? cartItem?.quantity || 0 : 0;
    const parentTyre = typeof product?.availableTyres === 'object' ? product.availableTyres : tyre;
    const canAddToCart = Boolean(parentTyre) && isSizeBuyable(product);
    const isOutOfStock = product?.availability === "out_of_stock";
    const showViewCart = quantityInCart > 0 && !isOutOfStock;
    const canNotify = !canAddToCart && product?.availability === "backorder";
    const setLoginOpen = useUiStore((state) => state.setLoginOpen);
    const toast = useToast();
    const [isNotifying, setIsNotifying] = useState(false);
    const userId = useAuthStore((state) => state.user?._id);
    const isNotified = useSyncExternalStore(
        subscribeNotified,
        () => Boolean(userId && readNotified()[userId]?.includes(String(product?._id))),
        () => false
    );
    const stopWaitingForLogin = useRef(null);

    useEffect(() => () => stopWaitingForLogin.current?.(), []);

    const isSingleSize = !!product?.price;
    const title = product?.hero?.title || tyre?.productName || "Tyre";
    const categoryName = product?.categoryId?.name || product?.availableTyres?.categoryId?.name || "Premium Tyre";

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    const displayPrice = formatPrice(product?.price)

    const labelText = "Price"
    const sizeCountText = product?.availability === "in_stock" ? "In Stock"
        : product?.availability === "Limited_stock" ? "Limited Stock"
        : product?.availability === "backorder" ? "Available To Order"
            : product?.availability === "preorder" ? "Pre Order"
                : "Out of Stock";

    const handleCardClick = () => {
        const tyreIdentifier = product?.availableTyres?.identifier || tyre?.identifier || "unknown";
        let url = `/tyres/${tyreIdentifier}/${product?.size?.toLowerCase().replace(/[\s/]/g, '-')}`;

        if (opposteProductId) {
            let queryValue = opposteProductId;

            if (Array.isArray(opposteProductId)) {
                queryValue = opposteProductId.map(item =>
                    item?.productIds?._id || item?._id || item
                ).filter(Boolean).join(',');
            } else if (typeof opposteProductId === 'object') {
                queryValue = opposteProductId?._id || String(opposteProductId);
            }

            url += `?opposteProductId=${encodeURIComponent(queryValue)}`;
        }

        router.push(url);
    };

    const handleViewDetails = (event) => {
        event.stopPropagation();
        handleCardClick();
    };

    const handleAddToCart = (event) => {
        event.stopPropagation();
        if (!canAddToCart) {
            handleCardClick();
            return;
        }
        const { front, rear, generic } = buildCartSelection([product]);
        addToCart(parentTyre, front, rear, generic, false);
    };

    const sendNotify = async () => {
        setIsNotifying(true);
        try {
            const notification = await notifyService.createNotification({ tyreSizeId: [product?._id] });
            rememberNotified(useAuthStore.getState().user?._id, product?._id);
            toast.success(notification?.data?.message || notification?.message || "We'll let you know when it's in stock.");
        } catch (error) {
            const message = error?.response?.data?.message || error?.message || "Failed to set notification";
            if (error?.response?.status === 409) {
                rememberNotified(useAuthStore.getState().user?._id, product?._id);
                toast.success(message);
            } else {
                toast.error(message);
            }
        } finally {
            setIsNotifying(false);
        }
    };

    const handleNotify = (event) => {
        event.stopPropagation();
        if (isNotifying || isNotified) return;
        if (useAuthStore.getState().isAuthenticated) {
            sendNotify();
            return;
        }

        stopWaitingForLogin.current?.();
        let unsubscribeAuth = null;
        let unsubscribeUi = null;
        const stop = () => {
            unsubscribeAuth?.();
            unsubscribeUi?.();
            stopWaitingForLogin.current = null;
        };
        unsubscribeAuth = useAuthStore.subscribe((state) => {
            if (!state.isAuthenticated) return;
            stop();
            sendNotify();
        });
        unsubscribeUi = useUiStore.subscribe((state) => {
            if (!state.isLoginOpen && !useAuthStore.getState().isAuthenticated) stop();
        });
        stopWaitingForLogin.current = stop;
        setLoginOpen(true);
    };

    const handleViewCart = (event) => {
        event.stopPropagation();
        setCartOpen(true);
    };

    return (
        <div
            onClick={handleCardClick}
            className={`group mt-1 cursor-pointer relative flex flex-col w-full bg-white/20 hover:bg-white/10 [.light-mode_&]:bg-white/20  [.light-mode_&]:backdrop-blur-3xl hover:bg-white/10 [.light-mode_&]:hover:bg-zinc-950/20 backdrop-blur-md border border-white/5 [.light-mode_&]:border-white/30 hover:border-orange-500/30 [.light-mode_&]:hover:border-orange-400/50 rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-[0_0_30px_rgba(249,115,22,0.15)] [.light-mode_&]:shadow-[0_2px_15px_rgba(0,0,0,0.04)] [.light-mode_&]:hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 ${className}`}
        >
            <Frost />
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 via-orange-500/0 to-orange-500/5 [.light-mode_&]:to-orange-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative w-full h-48 flex items-center justify-center p-4 overflow-hidden">
                <Image
                    src={ product?.sizeSpecificImages?.[0]?.imageUrl || product?.productImages?.[0] || product?.availableTyres?.productImages?.[0] || product?.availableTyres?.productImages?.[0]?.url || '/newlogo.webp'}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 280px, 300px"
                    imageClassName="object-contain group-hover:scale-105 transition-transform duration-500 ease-out drop-shadow-lg"
                />

                <div className="absolute inset-0 flex items-end justify-center  pointer-events-none">
                    <button
                        type="button"
                        onClick={handleViewDetails}
                        className="pointer-events-auto flex px-2 py-1 translate-y-3 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-black/15 text-[11px] font-black uppercase tracking-wider text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:border-orange-500 hover:bg-orange-500 focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:border-orange-500 focus-visible:bg-orange-500 focus-visible:outline-none pointer-coarse:hidden cursor-pointer"
                    >
                        View Details
                        <FiArrowRight aria-hidden="true" className="text-[10px]" />
                    </button>
                </div>

                <span className={`absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider backdrop-blur-md border transition-all duration-300 ${product?.availability === "in_stock"
                    ? "bg-emerald-500/10 [.light-mode_&]:bg-emerald-50 border-emerald-500/20 [.light-mode_&]:border-emerald-200 text-emerald-400 [.light-mode_&]:text-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                    : product?.availability === "Limited_stock"
                        ? "bg-orange-500/10 [.light-mode_&]:bg-orange-50 border-orange-500/20 [.light-mode_&]:border-orange-200 text-orange-400 [.light-mode_&]:text-orange-600 shadow-[0_0_10px_rgba(249,115,22,0.1)]"
                    : product?.availability === "backorder"
                        ? "bg-yellow-500/10 [.light-mode_&]:bg-yellow-50 border-yellow-500/20 [.light-mode_&]:border-yellow-200 text-yellow-400 [.light-mode_&]:text-yellow-600 shadow-[0_0_10px_rgba(234,179,8,0.1)]"
                        : product?.availability === "preorder"
                            ? "bg-blue-500/10 [.light-mode_&]:bg-blue-50 border-blue-500/20 [.light-mode_&]:border-blue-200 text-blue-400 [.light-mode_&]:text-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.1)]"
                            : "bg-red-500/10 [.light-mode_&]:bg-red-50 border-red-500/20 [.light-mode_&]:border-red-200 text-red-400 [.light-mode_&]:text-red-600 shadow-[0_0_10px_rgba(239,68,68,0.1)]"
                    }`}>
                    {product?.availability === "in_stock" || product?.availability === "Limited_stock" ? (
                        <FiCheckCircle size={10} className="" />
                    ) : product?.availability === "backorder" || product?.availability === "preorder" ? (
                        <FiClock size={10} />
                    ) : (
                        <FiXCircle size={10} />
                    )}
                    <span>{sizeCountText}</span>
                </span>
            </div>

            <div className="flex flex-col p-4 gap-3 flex-1 justify-between">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider transition-colors duration-500">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 [.light-mode_&]:bg-zinc-100 border border-white/10 [.light-mode_&]:border-zinc-200 text-zinc-300 [.light-mode_&]:text-zinc-700 backdrop-blur-md shadow-sm transition-all duration-300 group-hover:border-orange-500/30">
                            <FiTag className="text-[10px] text-orange-400 shrink-0" />
                            <span>{categoryName}</span>
                        </span>
                        {product?.size && (
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-orange-500/20 [.light-mode_&]:bg-orange-50 border border-orange-500/50 [.light-mode_&]:border-orange-200 text-orange-400 [.light-mode_&]:text-orange-600 backdrop-blur-md shadow-[0_0_12px_rgba(249,115,22,0.15)] transition-all duration-300 group-hover:bg-orange-500/20 group-hover:border-orange-500/50">
                                <FiMaximize2 className="text-[10px] shrink-0" />
                                <span>{product?.size}</span>
                            </span>
                        )}
                    </div>

                    <h3 className="text-base md:text-lg font-black text-zinc-100 [.light-mode_&]:text-zinc-800 group-hover:text-white [.light-mode_&]:group-hover:text-zinc-950 uppercase tracking-tight line-clamp-2 transition-colors duration-500">
                        {title}
                    </h3>
                </div>

                <div className="flex items-end justify-between gap-2 pt-3 border-t border-white/10 transition-colors duration-500">
                    <div className="flex flex-col">
                        <span className="text-[9px] text-white/80 [.light-mode_&]:text-zinc-600 font-bold uppercase tracking-wider mb-0.5 transition-colors duration-500">{labelText}</span>
                        <span className="text-base md:text-lg font-black text-white [.light-mode_&]:text-zinc-900 transition-colors duration-500">
                            {displayPrice}
                        </span>
                    </div>

                    {isOutOfStock ? (
                        <span onClick={(event) => event.stopPropagation()} className="cursor-not-allowed">
                            <button
                                type="button"
                                disabled
                                className="flex items-center justify-center w-auto h-9 px-4 rounded-lg border border-white/10 [.light-mode_&]:border-zinc-200 bg-white/5 [.light-mode_&]:bg-zinc-100 text-xs font-black uppercase tracking-wider text-zinc-400 [.light-mode_&]:text-zinc-500 pointer-events-none"
                            >
                                Out of Stock
                            </button>
                        </span>
                    ) : canNotify && isNotified ? (
                        <span onClick={(event) => event.stopPropagation()} className="cursor-default">
                            <button
                                type="button"
                                disabled
                                className="flex items-center gap-1.5 justify-center w-auto h-9 px-4 rounded-lg border border-white/10 [.light-mode_&]:border-zinc-200 bg-white/5 [.light-mode_&]:bg-zinc-100 text-xs font-black uppercase tracking-wider text-zinc-400 [.light-mode_&]:text-zinc-500 pointer-events-none"
                            >
                                <FiCheck aria-hidden="true" className="text-sm" />
                                Notified
                            </button>
                        </span>
                    ) : canNotify ? (
                        <button
                            type="button"
                            onClick={handleNotify}
                            disabled={isNotifying}
                            className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider justify-center w-auto h-9 px-4 rounded-lg bg-orange-500 text-white border border-orange-500 hover:bg-orange-600 hover:border-orange-600 active:scale-95 disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 transition-all duration-300 cursor-pointer"
                        >
                            <FiBell aria-hidden="true" className="text-sm" />
                            Notify Me
                        </button>
                    ) : showViewCart ? (
                        <button
                            type="button"
                            onClick={handleViewCart}
                            className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider justify-center w-auto h-9 px-4 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500 hover:bg-orange-500 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 transition-all duration-300 cursor-pointer"
                        >
                            <FiShoppingCart aria-hidden="true" className="text-sm" />
                            View Cart
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider justify-center w-auto h-9 px-4 rounded-lg bg-orange-500 text-white border border-orange-500 hover:bg-orange-600 hover:border-orange-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 transition-all duration-300 cursor-pointer"
                        >
                            Add to Cart
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
