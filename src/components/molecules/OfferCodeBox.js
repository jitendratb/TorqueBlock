"use client";

import React, { useCallback, useId, useMemo, useState } from 'react';
import { IoAlertCircleOutline, IoCheckmarkCircle, IoChevronDown, IoInformationCircleOutline, IoPricetagsOutline, IoTicketOutline } from 'react-icons/io5';
import { CgSpinner } from 'react-icons/cg';
import couponService from '@/services/couponService';
import useCheckoutStore, { getCartTotals, getCouponConditionError, getCouponDiscount, hasOfferItem } from '@/stores/checkoutStore';
import { useToast } from '@/context/ToastContext';
import usePublicCoupons from '@/hooks/usePublicCoupons';
import { canEstimate, formatCouponOff, getCouponUpsell } from '@/utils/couponNudge';
import { getWaivedDeliveryCharge } from '@/utils/deliveryCharge';

const OFFER_ITEM_ERROR = 'Not eligible: your cart already has an exclusive offer discount.';

const offerLabel = (offer, formatPrice) => {
    if (!offer.discountValue) return offer.description || 'Discount on selected items';
    const off = `${formatCouponOff(offer, formatPrice)} off`;
    return offer.selectedItemsOnly ? `${off} on selected items` : off;
};

const validTill = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

const iconTile = 'grid size-8 shrink-0 place-items-center rounded-lg';

function AppliedCoupon({ coupon, cart, discount, offerInCart, formatPrice, onRemove }) {
    const saved = discount + getWaivedDeliveryCharge(cart, coupon);
    const saves = saved > 0;
    const note = offerInCart
        ? OFFER_ITEM_ERROR
        : getCouponConditionError(cart, coupon) || 'Coupon applied, but not applicable to your items.';

    return (
        <div role="status" className="flex items-center gap-2.5 py-2.5 pl-2.5 pr-2">
            <span aria-hidden="true" className={`${iconTile} ${saves ? 'bg-emerald-500/15 text-emerald-400' : 'bg-orange-500/15 text-orange-400'}`}>
                {saves ? <IoCheckmarkCircle className="text-lg" /> : <IoAlertCircleOutline className="text-lg" />}
            </span>
            <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                    <span className="truncate font-mono text-xs font-bold tracking-wider text-white">{coupon.name}</span>
                    {saves && (
                        <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-px text-[9px] font-black uppercase tracking-wider text-emerald-400">
                            Applied
                        </span>
                    )}
                </span>
                <span className={`mt-0.5 block text-[11px] font-semibold leading-snug ${saves ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {saves ? `You save ${formatPrice(saved)} on this order` : note}
                </span>
            </span>
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove coupon ${coupon.name}`}
                className="shrink-0 cursor-pointer rounded-lg px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 transition-colors hover:bg-white/5 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
                Remove
            </button>
        </div>
    );
}

function OfferCard({ row, isBest, cart, subtotal, applyingCode, formatPrice, onApply }) {
    const { offer, conditionError, available, saving } = row;
    const minOrder = Number(offer.minOrderValue) || 0;
    const hint = conditionError ? getCouponUpsell(cart, offer, formatPrice) || conditionError : '';
    const progress = conditionError && minOrder > subtotal ? Math.max(6, Math.round((subtotal / minOrder) * 100)) : 0;
    const headline = saving > 0 ? `Save ${formatPrice(saving)} on this order` : offerLabel(offer, formatPrice);
    const details = [
        offer.selectedItemsOnly && 'Selected items',
        minOrder > 0 && `Min ${formatPrice(minOrder)}`,
        offer.customerType === 'new' && 'First order',
        offer.customerType === 'repeat' && 'Returning customers',
        offer.expireDate && `Till ${validTill(offer.expireDate)}`,
    ].filter(Boolean).join(' · ');
    const isApplyingThis = applyingCode === offer.name;
    const Tag = available ? 'button' : 'div';
    const actionProps = available
        ? {
            type: 'button',
            onClick: () => onApply(offer.name),
            disabled: Boolean(applyingCode),
            'aria-label': `Apply ${offer.name}. ${headline}. ${details}`,
        }
        : {};

    return (
        <Tag
            {...actionProps}
            className={`group flex w-full items-stretch overflow-hidden rounded-lg border text-left transition-colors duration-200 ${available
                ? `cursor-pointer bg-white/[0.03] hover:border-orange-500/50 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-wait ${isBest ? 'border-orange-500/35' : 'border-white/[0.08]'}`
                : 'border-white/[0.05] bg-white/[0.015]'
                }`}
        >
            <span
                className={`flex w-16 shrink-0 flex-col items-center justify-center border-r border-dashed px-1 py-2 ${available
                    ? 'border-orange-500/25 bg-gradient-to-br from-orange-500/25 to-orange-600/5 text-orange-300'
                    : 'border-white/10 bg-white/[0.02] text-zinc-500'
                    }`}
            >
                {offer.discountValue ? (
                    <>
                        <span className="text-sm font-black leading-none tracking-tight">{formatCouponOff(offer, formatPrice)}</span>
                        <span className="mt-1 text-[8px] font-black uppercase leading-none tracking-[0.25em]">Off</span>
                    </>
                ) : (
                    <span className="text-[10px] font-black uppercase tracking-widest">Deal</span>
                )}
            </span>

            <span className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5">
                <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                        <span className={`font-mono text-xs font-bold tracking-wider ${available ? 'text-white' : 'text-zinc-400'}`}>
                            {offer.name}
                        </span>

                        {isBest && (
                            <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-px text-[9px] font-black uppercase tracking-wider text-emerald-400">
                                Best value
                            </span>
                        )}
                        
                    </span>
                    <span className={`mt-0.5 block truncate text-[11px] font-semibold ${saving > 0 ? 'text-emerald-400' : available ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {headline}
                    </span>
                    {hint ? (
                        <>
                            <span className="mt-1 block text-[11px] leading-snug text-orange-400">{hint}</span>
                            {progress > 0 && (
                                <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.06]">
                                    <span
                                        className="block h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
                                        style={{ width: `${progress}%` }}
                                    />
                                </span>
                            )}
                        </>
                    ) : (
                        details && <span className="mt-0.5 block truncate text-[11px] text-white/60">{details}</span>
                    )}
                </span>

                {available && (
                    <span className="flex min-w-14 shrink-0 items-center justify-center rounded-md border border-orange-500/50 bg-orange-500/10 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-orange-400 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                        {isApplyingThis ? <CgSpinner aria-hidden="true" className="animate-spin text-sm" /> : 'Apply'}
                    </span>
                )}
            </span>
        </Tag>
    );
}

export default function OfferCodeBox({ cart, discount, formatPrice }) {
    const toast = useToast();
    const inputId = useId();
    const errorId = useId();
    const panelId = useId();
    const coupon = useCheckoutStore((state) => state.coupon);
    const setCoupon = useCheckoutStore((state) => state.setCoupon);
    const [isOpen, setIsOpen] = useState(false);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [applyingCode, setApplyingCode] = useState('');
    const offers = usePublicCoupons();
    const offerInCart = hasOfferItem(cart);
    const { subtotal } = getCartTotals(cart);

    const rows = useMemo(() => offers
        .map((offer) => {
            const conditionError = getCouponConditionError(cart, offer);
            const available = !offerInCart && !conditionError;
            const saving = available && canEstimate(offer) ? getCouponDiscount(cart, offer) : 0;
            return { offer, conditionError, available, saving };
        })
        .sort((a, b) => Number(b.available) - Number(a.available) || b.saving - a.saving), [cart, offers, offerInCart]);

    const eligibleCount = rows.filter((row) => row.available).length;
    const bestCode = eligibleCount > 1 && rows[0].saving > rows[1].saving ? rows[0].offer.name : '';

    const handleApply = useCallback(async (offerCode) => {
        const value = (typeof offerCode === 'string' ? offerCode : code).trim();
        if (value !== code) setCode(value);
        if (!value) {
            setError('Please enter a coupon code');
            return;
        }
        if (offerInCart) {
            setError(OFFER_ITEM_ERROR);
            return;
        }
        setError('');
        setApplyingCode(value);
        try {
            const response = await couponService.applyCoupon(value, getCartTotals(cart));
            const conditionError = response?.success ? getCouponConditionError(cart, response.data) : '';
            if (response?.success && !conditionError) {
                setCoupon(response.data);
                setIsOpen(false);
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
            setApplyingCode('');
        }
    }, [code, cart, offerInCart, setCoupon, toast]);

    const handleRemove = useCallback(() => {
        setCoupon(null);
        setCode('');
        setError('');
    }, [setCoupon]);

    const isApplying = Boolean(applyingCode);
    const canApply = Boolean(code.trim()) && !isApplying;
    const isTypedApplying = isApplying && applyingCode === code.trim();
    const tone = coupon
        ? discount > 0 ? 'border-emerald-500/30 bg-emerald-500/[0.06]' : 'border-orange-500/30 bg-orange-500/[0.06]'
        : error
            ? 'border-red-500/40 bg-white/[0.03]'
            : 'border-white/[0.08] bg-white/[0.03] has-[input:focus]:border-orange-500/60 has-[input:focus]:bg-white/[0.05]';

    return (
        <div className={`overflow-hidden rounded-xl border transition-colors duration-200 ${tone}`}>
            {coupon ? (
                <AppliedCoupon
                    coupon={coupon}
                    cart={cart}
                    discount={discount}
                    offerInCart={offerInCart}
                    formatPrice={formatPrice}
                    onRemove={handleRemove}
                />
            ) : (
                <>
                    <div className="flex items-center gap-2.5 py-2 pl-2.5 pr-2">
                        <label htmlFor={inputId} className={`${iconTile} cursor-text bg-orange-500/10 text-orange-400`}>
                            <IoTicketOutline aria-hidden="true" className="text-base" />
                            <span className="sr-only">Offer or referral code</span>
                        </label>
                        <input
                            id={inputId}
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value.toUpperCase());
                                if (error) setError('');
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    if (!isApplying) handleApply();
                                }
                            }}
                            placeholder="Coupon or referral code"
                            autoComplete="off"
                            autoCapitalize="characters"
                            spellCheck={false}
                            enterKeyHint="go"
                            disabled={isApplying}
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? errorId : undefined}
                            className="min-w-0 flex-1 bg-transparent py-1.5 font-mono text-sm font-semibold tracking-wider text-white outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-zinc-500 disabled:opacity-60 pointer-coarse:text-base/5"
                        />
                        <button
                            type="button"
                            onClick={() => handleApply()}
                            disabled={!canApply}
                            aria-busy={isTypedApplying}
                            className={`flex h-9 min-w-[4.5rem] shrink-0 items-center justify-center rounded-lg px-3.5 text-[11px] font-black uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${isTypedApplying
                                ? 'cursor-wait bg-orange-500 text-white'
                                : canApply
                                    ? 'cursor-pointer bg-orange-500 text-white shadow-[0_2px_12px_rgba(249,115,22,0.3)] hover:bg-orange-600'
                                    : 'cursor-not-allowed bg-white/[0.06] text-zinc-500'
                                }`}
                        >
                            {isTypedApplying ? (
                                <>
                                    <CgSpinner aria-hidden="true" className="animate-spin text-base" />
                                    <span className="sr-only">Applying</span>
                                </>
                            ) : 'Apply'}
                        </button>
                    </div>
                    {error && (
                        <p id={errorId} role="alert" className="-mt-0.5 flex items-start gap-1.5 px-3 pb-2.5 text-[11px] font-semibold leading-snug text-red-400">
                            <IoAlertCircleOutline aria-hidden="true" className="mt-px shrink-0 text-sm" />
                            {error}
                        </p>
                    )}
                </>
            )}

            {!coupon && rows.length > 0 && (
                <>
                    <button
                        type="button"
                        onClick={() => setIsOpen((prev) => !prev)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="flex w-full cursor-pointer items-center gap-2.5 border-t border-white/[0.06] py-2.5 pl-2.5 pr-3 text-left transition-colors hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-500"
                    >
                        <span aria-hidden="true" className="grid w-8 shrink-0 place-items-center text-zinc-400">
                            <IoPricetagsOutline className="text-sm" />
                        </span>
                        <span className="flex-1 text-xs font-semibold text-zinc-200">
                            {isOpen ? 'Hide offers' : `View all ${rows.length} ${rows.length === 1 ? 'offer' : 'offers'}`}
                        </span>
                        {eligibleCount > 0 && (
                            <span className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 py-0.5 pl-1 pr-2 text-[10px] font-bold text-emerald-400">
                                <IoCheckmarkCircle aria-hidden="true" className="text-xs" />
                                {eligibleCount} eligible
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
                        className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                        <div className="overflow-hidden">
                            {offerInCart && (
                                <p className="mx-3 mb-2 flex items-start gap-1.5 rounded-md bg-white/[0.03] px-2.5 py-2 text-[11px] leading-snug text-zinc-400">
                                    <IoInformationCircleOutline aria-hidden="true" className="mt-px shrink-0 text-sm" />
                                    Coupons can&apos;t be combined with the exclusive offer item in your cart.
                                </p>
                            )}
                            <ul className="glass-prism-scrollbar max-h-60 space-y-2 overflow-y-auto overscroll-contain px-2.5 pb-2.5">
                                {rows.map((row) => (
                                    <li key={row.offer.name}>
                                        <OfferCard
                                            row={row}
                                            isBest={row.offer.name === bestCode}
                                            cart={cart}
                                            subtotal={subtotal}
                                            applyingCode={applyingCode}
                                            formatPrice={formatPrice}
                                            onApply={handleApply}
                                        />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
