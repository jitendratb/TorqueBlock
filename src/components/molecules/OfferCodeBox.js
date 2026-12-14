"use client";

import React, { useCallback, useId, useState } from 'react';
import { IoTicketOutline, IoChevronDown, IoCheckmarkCircleOutline, IoCloseCircleOutline } from 'react-icons/io5';
import { Input } from '@/components/atoms/input';
import couponService from '@/services/couponService';
import useCheckoutStore, { getCartTotals, getCouponConditionError, hasOfferItem } from '@/stores/checkoutStore';
import { useToast } from '@/context/ToastContext';
import usePublicCoupons from '@/hooks/usePublicCoupons';
import { getCouponUpsell, getEligibleCoupons } from '@/utils/couponNudge';

const offerLabel = (offer, formatPrice) => {
    if (!offer.discountValue) return offer.description || 'Discount on selected items';
    const off = offer.discountCategory === 'percentage' ? `${offer.discountValue}% off` : `${formatPrice(offer.discountValue)} off`;
    return offer.selectedItemsOnly ? `${off} on selected items` : off;
};

const offerAmount = (offer, formatPrice) => {
    if (!offer.discountValue) return 'Deal';
    return offer.discountCategory === 'percentage' ? `${offer.discountValue}%` : formatPrice(offer.discountValue);
};

const validTill = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

export default function OfferCodeBox({ cart, discount, formatPrice }) {
    const toast = useToast();
    const panelId = useId();
    const coupon = useCheckoutStore((state) => state.coupon);
    const setCoupon = useCheckoutStore((state) => state.setCoupon);
    const [isOpen, setIsOpen] = useState(false);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [isApplying, setIsApplying] = useState(false);
    const offers = usePublicCoupons();
    const offerInCart = hasOfferItem(cart);
    const eligibleCount = !coupon && !offerInCart ? getEligibleCoupons(cart, offers).length : 0;

    const handleApply = useCallback(async (offerCode) => {
        const value = typeof offerCode === 'string' ? offerCode : code;
        if (value !== code) setCode(value);
        if (!value) {
            setError('Please enter a coupon code');
            return;
        }
        if (offerInCart) {
            setError('Not eligible: your cart already has an exclusive offer discount.');
            return;
        }
        setError('');
        setIsApplying(true);
        try {
            const response = await couponService.applyCoupon(value, getCartTotals(cart));
            const conditionError = response?.success ? getCouponConditionError(cart, response.data) : '';
            if (response?.success && !conditionError) {
                setCoupon(response.data);
                toast.success('Coupon applied successfully');
            } else if (conditionError) {
                setCoupon(null);
                setError(conditionError);
            } else {
                setCoupon(null);
                setError(response?.message || 'Invalid coupon');
            }
        } catch (err) {
            setCoupon(null);
            setError(err?.response?.data?.message || 'Failed to apply coupon');
        } finally {
            setIsApplying(false);
        }
    }, [code, cart, offerInCart, setCoupon, toast]);

    const handleRemove = useCallback(() => {
        setCoupon(null);
        setCode('');
        setError('');
    }, [setCoupon]);

    return (
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.05]">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
                <IoTicketOutline aria-hidden="true" className="shrink-0 text-lg text-orange-400" />
                <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-white">Have an offer code?</span>
                </span>
                {eligibleCount > 0 && (
                    <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        {eligibleCount} {eligibleCount === 1 ? 'offer' : 'offers'} eligible
                    </span>
                )}
                <IoChevronDown
                    aria-hidden="true"
                    className={`shrink-0 text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <div
                id={panelId}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
                <div className="overflow-hidden">
                    <div className="px-3.5 pb-3.5">
                        <div className="flex gap-2 items-start">
                            <Input
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    if (error) setError('');
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !coupon) {
                                        e.preventDefault();
                                        handleApply();
                                    }
                                }}
                                aria-label="Offer or referral code"
                                placeholder="Offer or referral code"
                                variant="glass"
                                disabled={isApplying || !!coupon}
                                error={error}
                                wrapperClassName="flex-1"
                                size="md"
                            />
                            {!coupon ? (
                                <button
                                    type="button"
                                    onClick={() => handleApply()}
                                    disabled={isApplying || !code}
                                    className="shrink-0 cursor-pointer rounded-lg border border-orange-500 bg-orange-500 px-4 py-2.5 md:py-3.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isApplying ? 'Applying...' : 'Apply'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="shrink-0 cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 md:py-3.5 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/20 flex items-center gap-1"
                                >
                                    <IoCloseCircleOutline className="text-base" />
                                    Remove
                                </button>
                            )}
                        </div>
                        {coupon && discount > 0 && (
                            <div className="mt-2 text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                                <IoCheckmarkCircleOutline className="text-base" />
                                Coupon applied! You save {formatPrice(discount)}
                            </div>
                        )}
                        {coupon && discount === 0 && (
                            <div className="mt-2 text-[11px] font-bold text-orange-400">
                                {offerInCart
                                    ? 'Not eligible: your cart already has an exclusive offer discount.'
                                    : getCouponConditionError(cart, coupon) || 'Coupon applied, but not applicable to your items.'}
                            </div>
                        )}
                        {!coupon && offers.length > 0 && (
                            <div className="mt-3">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Available offers</p>
                                <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto overscroll-contain pr-1">
                                    {offers.map((offer) => {
                                        const conditionError = getCouponConditionError(cart, offer);
                                        const available = !conditionError && !offerInCart;
                                        const details = [
                                            offer.selectedItemsOnly && 'Selected items',
                                            offer.minOrderValue > 0 && `Min ${formatPrice(offer.minOrderValue)}`,
                                            offer.customerType === 'new' && 'First order',
                                            offer.customerType === 'repeat' && 'Returning customers',
                                            `Till ${validTill(offer.expireDate)}`,
                                        ].filter(Boolean).join(' · ');
                                        return (
                                            <li key={offer.name}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleApply(offer.name)}
                                                    disabled={isApplying || !available}
                                                    aria-label={`Apply ${offer.name}: ${offerLabel(offer, formatPrice)}. ${conditionError || details}`}
                                                    className="group flex w-full cursor-pointer items-stretch overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03] text-left transition-all duration-300 hover:border-orange-500/40 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:hover:border-white/[0.08] disabled:hover:bg-white/[0.03]"
                                                >
                                                    <span className={`flex w-16 shrink-0 flex-col items-center justify-center border-r border-dashed border-white/15 px-1 py-2 ${available ? 'bg-gradient-to-br from-orange-500/30 to-orange-600/10 text-orange-300' : 'bg-white/[0.03] text-zinc-500'}`}>
                                                        <span className="text-sm font-black leading-none tracking-tight">{offerAmount(offer, formatPrice)}</span>
                                                        <span className="mt-1 text-[8px] font-black uppercase leading-none tracking-[0.25em]">Off</span>
                                                    </span>
                                                    <span className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2">
                                                        <span className="min-w-0 flex-1">
                                                            <span className={`block truncate font-mono text-xs font-bold tracking-wider ${available ? 'text-white' : 'text-zinc-400'}`}>{offer.name}</span>
                                                            <span className={`mt-0.5 block text-[10px] leading-snug ${conditionError ? 'line-clamp-2 text-orange-400' : 'truncate text-zinc-400'}`}>
                                                                {conditionError ? getCouponUpsell(cart, offer, formatPrice) || conditionError : details}
                                                            </span>
                                                        </span>
                                                        {available && (
                                                            <span className="shrink-0 rounded-md border border-orange-500/50 bg-orange-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-orange-400 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                                                                Apply
                                                            </span>
                                                        )}
                                                    </span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
