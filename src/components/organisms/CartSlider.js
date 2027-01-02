"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useCartStore from '@/stores/cartStore';
import useCheckoutStore, { getCouponDiscount } from '@/stores/checkoutStore';
import { getBaseDeliveryCharge, getCartDeliveryCharge, getFreeDeliveryLabel } from '@/utils/deliveryCharge';
import { useToast } from '@/context/ToastContext';
import Slider from './Slider';
import CartItem from '@/components/molecules/CartItem';
import CartPairSuggestion from '@/components/molecules/CartPairSuggestion';
import OfferCodeBox from '@/components/molecules/OfferCodeBox';
import PriceBreakdown from '@/components/molecules/PriceBreakdown';
import ReferEarnCard from '@/app/(shop)/Components/ReferEarn/ReferEarnCard';
import { formatPrice } from '@/utils/formatPrice';
import { FaArrowRightLong } from "react-icons/fa6";
import { IoCartOutline } from "react-icons/io5";
import { CgSpinner } from 'react-icons/cg';

export default function CartSlider() {
    const toast = useToast();
    const { cart, isSliderOpen, setSliderOpen, addToCart, removeFromCart, updateQuantity, getCartTotal, getCartOriginalTotal } = useCartStore();
    const coupon = useCheckoutStore((state) => state.coupon);
    const isStarting = useCheckoutStore((state) => state.status === 'starting');
    const startCheckout = useCheckoutStore((state) => state.startCheckout);
    const [isScrolling, setIsScrolling] = useState(false);
    const scrollTimer = useRef(null);

    const hasOutOfStockItems = useMemo(() => {
        return cart.some(item => {
            const frontOut = item.selectedFront && item.selectedFront.availability === "out_of_stock";
            const rearOut = item.selectedRear && item.selectedRear.availability === "out_of_stock";
            const genOut = item.selectedGeneric && item.selectedGeneric.availability === "out_of_stock";
            return frontOut || rearOut || genOut;
        });
    }, [cart]);

    const suggestionItemId = useMemo(() => {
        const positions = {};
        cart.forEach((item) => {
            const familyId = item.product?._id;
            if (!familyId) return;
            positions[familyId] = positions[familyId] || { front: false, rear: false };
            if (item.selectedFront) positions[familyId].front = true;
            if (item.selectedRear) positions[familyId].rear = true;
        });
        const unpaired = cart.filter((item) => {
            const p = positions[item.product?._id];
            if (!p || item.selectedGeneric) return false;
            return (item.selectedFront && !p.rear) || (item.selectedRear && !p.front);
        });
        return unpaired.length ? unpaired[unpaired.length - 1].id : null;
    }, [cart]);

    const handleAddPair = useCallback(async (product, size, target, qty = 1) => {
        const entry = {
            _id: size._id,
            size: size.size,
            identifier: size.identifier,
            price: size.price,
            discount: size.discount || 0,
            sku: size.sku,
            position: size.position,
            availability: size.availability,
            type: 'Tyre',
        };
        const added = target === 'Rear'
            ? addToCart(product, null, entry, null, true)
            : addToCart(product, entry, null, null, true);
        toast.success(`${qty} × ${target} tyre ${size.size} added to cart`);
        if (qty > 1) {
            await added;
            updateQuantity(`${product._id}-${size._id}`, qty - 1);
        }
    }, [addToCart, updateQuantity, toast]);

    const couponDiscount = useMemo(() => getCouponDiscount(cart, coupon), [cart, coupon]);

    const totalItems = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }, [cart]);

    const handleClose = useCallback(() => {
        setSliderOpen(false);
    }, [setSliderOpen]);

    const handleBodyScroll = useCallback((e) => {
        const el = e.currentTarget;
        clearTimeout(scrollTimer.current);
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
            setIsScrolling(false);
            return;
        }
        setIsScrolling(true);
        scrollTimer.current = setTimeout(() => setIsScrolling(false), 300);
    }, []);

    useEffect(() => () => clearTimeout(scrollTimer.current), []);

    const handleCheckout = useCallback(() => {
        if (hasOutOfStockItems) {
            toast.warning("Please remove out of stock items from your cart before proceeding.");
            return;
        }
        startCheckout();
    }, [hasOutOfStockItems, toast, startCheckout]);

    const headerTitle = useMemo(() => {
        return (
            <div className="flex items-center gap-2">
                <IoCartOutline className="text-orange-500 text-2xl" />
                <h3 className="text-xs font-black uppercase tracking-widest text-white">
                    Shopping Cart
                </h3>
                {totalItems > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-[10px] font-black text-orange-400">
                        {totalItems} items
                    </span>
                )}
            </div>
        );
    }, [totalItems]);

    const footerContent = useMemo(() => {
        if (cart.length === 0) return null;
        const subtotal = getCartTotal();
        const deliveryCharge = getCartDeliveryCharge(cart, coupon);

        return (
            <div className="space-y-2">
                <OfferCodeBox cart={cart} discount={couponDiscount} formatPrice={formatPrice} />

                <PriceBreakdown
                    itemCount={totalItems}
                    originalTotal={getCartOriginalTotal()}
                    subtotal={subtotal}
                    couponDiscount={couponDiscount}
                    couponName={coupon?.name}
                    deliveryCharge={deliveryCharge}
                    freeDeliveryLabel={getFreeDeliveryLabel(cart, coupon)}
                    waivedDeliveryCharge={getBaseDeliveryCharge(cart)}
                />

                <div>
                    <button
                        type="button"
                        onClick={handleCheckout}
                        disabled={isStarting}
                        aria-busy={isStarting}
                        className={`group w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] text-center transition-all duration-300 flex items-center justify-center gap-2 disabled:pointer-events-none ${hasOutOfStockItems
                                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50 border border-white/5"
                                : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-[0_4px_20px_rgba(249,115,22,0.15)] hover:shadow-[0_4px_30px_rgba(249,115,22,0.35)] cursor-pointer"
                            }`}
                    >
                        {isStarting ? (
                            <>
                                Opening Checkout
                                <CgSpinner className="animate-spin text-sm" />
                            </>
                        ) : (
                            <>
                                Proceed to Checkout
                                <FaArrowRightLong className="text-xs group-hover:translate-x-1 transition-transform duration-300" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        );
    }, [cart, getCartTotal, getCartOriginalTotal, couponDiscount, coupon, totalItems, handleCheckout, isStarting, hasOutOfStockItems]);

    return (
        <Slider
            isOpen={isSliderOpen}
            onClose={handleClose}
            title={headerTitle}
            footer={footerContent}
            onBodyScroll={handleBodyScroll}
            size="sm"
            placement="right"
        >
            {cart.length > 0 ? (
                <div className="space-y-2">
                    {cart.map((item) => (
                        <div key={item.id} className="space-y-2">
                            <CartItem
                                item={item}
                                formatPrice={formatPrice}
                                updateQuantity={updateQuantity}
                                removeFromCart={removeFromCart}
                                onNavigate={handleClose}
                            />
                            {item.id === suggestionItemId && (
                                <CartPairSuggestion item={item} formatPrice={formatPrice} onAdd={handleAddPair} onNavigate={handleClose} />
                            )}
                        </div>
                    ))}
                    <ReferEarnCard
                        onClick={handleClose}
                        className={`sticky bottom-0 z-10 backdrop-blur-3xl ${isScrolling ? 'pointer-events-none translate-y-2 opacity-0' : ''}`}
                    />
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6 gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-900/40 border border-white/5 flex items-center justify-center text-zinc-500 shadow-[inset_0_0_15px_rgba(255,255,255,0.02)]">
                        <IoCartOutline className="text-2xl" />
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-xs font-black text-white uppercase tracking-widest">
                            Your Cart is Empty
                        </h4>
                        <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed font-medium">
                            Choose high-performance tyres and tubes for your motorcycle to unlock ultimate grip and track control.
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer"
                    >
                        Continue Browsing
                    </button>
                </div>
            )}
        </Slider>
    );
}
