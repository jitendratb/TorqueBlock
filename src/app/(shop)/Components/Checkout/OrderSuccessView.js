"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiCheck, FiCopy, FiHome, FiPackage, FiTruck, FiX } from 'react-icons/fi';
import { GiTyre } from 'react-icons/gi';
import { IoSparkles } from 'react-icons/io5';
import { siteConfig } from '@/config/site';
import CustomImage from '@/components/molecules/CustomImage';
import { formatPrice } from '@/utils/formatPrice';
import { copyText } from '@/utils/share';
import ReferralMiniPass from '../ReferEarn/ReferralMiniPass';
import { EARN_PER_TUBE, EARN_PER_TYRE, REFERRAL_MAX_FRIEND_DISCOUNT, REFER_EARN_HREF, formatMoney } from '../ReferEarn/referralUtils';

const SUPPORT_NUMBER = siteConfig.phone.replace(/\D/g, '');

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent';
const LABEL = 'text-[10px] font-bold uppercase tracking-[0.2em] text-white/65';

const LAYOUTS = {
    overlay: { wrapper: 'min-h-[calc(100dvh-3rem)] py-4 lg:min-h-[calc(100dvh-2rem)] lg:py-0', panel: 'lg:max-h-[calc(100dvh-5rem)]' },
    page: { wrapper: 'min-h-[calc(100dvh-5rem)] py-4 md:min-h-[calc(100dvh-6.25rem)]', panel: 'lg:max-h-[calc(100dvh-8.25rem)]' },
};

const PAYMENT_METHODS = { gokwik: 'GoKwik', razorpay: 'Razorpay', cod: 'Cash on delivery' };

const PAYMENT_STATUS = {
    paid: { label: 'Paid', className: 'border-emerald-300/50 bg-emerald-500/25 text-emerald-100' },
    partially_paid: { label: 'Partially paid', className: 'border-amber-300/50 bg-amber-500/25 text-amber-100' },
    pending: { label: 'Pending', className: 'border-amber-300/50 bg-amber-500/25 text-amber-100' },
    failed: { label: 'Failed', className: 'border-rose-300/50 bg-rose-500/25 text-rose-100' },
    refunded: { label: 'Refunded', className: 'border-white/25 bg-white/15 text-white' },
    partially_refunded: { label: 'Partially refunded', className: 'border-white/25 bg-white/15 text-white' },
};

const placedOnFormatter = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
});

const formatPlacedOn = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? placedOnFormatter.format(date) : null;
};

const lineTotal = (item) => Number(item.totalPrice ?? (item.unitPrice || 0) * (item.quantity || 1)) || 0;

function CopyOrderId({ value }) {
    const [copied, setCopied] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const handleCopy = async () => {
        if (!(await copyText(value))) return;
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Order ID copied' : 'Copy order ID'}
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border transition-colors ${copied
                ? 'border-emerald-300/50 bg-emerald-500/25 text-emerald-100'
                : 'border-white/25 bg-white/10 text-white/85 hover:border-white/40 hover:bg-white/20 hover:text-white'
                } ${FOCUS_RING}`}
        >
            {copied ? <FiCheck aria-hidden="true" className="text-xs lg:text-sm" /> : <FiCopy aria-hidden="true" className="text-xs lg:text-sm" />}
            <span className="sr-only" aria-live="polite">{copied ? 'Order ID copied' : ''}</span>
        </button>
    );
}

function MetaItem({ label, className = '', children }) {
    return (
        <div className={`min-w-0 px-4 py-2 sm:px-5 ${className}`}>
            <dt className={LABEL}>{label}</dt>
            <dd className=" flex min-h-7 items-center gap-2 text-sm font-semibold text-white">{children}</dd>
        </div>
    );
}

function ProgressSteps({ placedOn }) {
    const steps = [
        { icon: FiPackage, label: 'Order placed', detail: placedOn || 'Just now', done: true },
        { icon: FiTruck, label: 'Shipped', detail: 'Tracking shows up in My Orders' },
        { icon: FiHome, label: 'Delivered', detail: 'Right to your doorstep' },
    ];

    return (
        <ol className="grid grid-cols-3 gap-3">
            {steps.map(({ icon: Icon, label, detail, done }, index) => (
                <li key={label} className="min-w-0">
                    <div className="flex items-center gap-2">
                        <span
                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm ${done
                                ? 'border-emerald-300/50 bg-emerald-500/25 text-emerald-100'
                                : 'border-white/25 bg-white/10 text-white/80'
                                }`}
                        >
                            {done ? <FiCheck aria-hidden="true" strokeWidth={3} /> : <Icon aria-hidden="true" />}
                        </span>
                        {index < steps.length - 1 && (
                            <span aria-hidden="true" className={`h-px flex-1 ${done ? 'bg-gradient-to-r from-emerald-300/70 to-white/25' : 'bg-white/25'}`} />
                        )}
                    </div>
                    <p className={`mt-2 text-[11px] font-bold sm:mt-2.5 sm:text-xs ${done ? 'text-white' : 'text-white/90'}`}>
                        {label}
                        {done && <span className="sr-only"> (done)</span>}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-white/80 lg:text-sm">{detail}</p>
                </li>
            ))}
        </ol>
    );
}

export default function OrderSuccessView({ orderDetails, onClose, titleId = 'order-success-title', showProgress = true, layout = 'overlay' }) {
    if (!orderDetails) return null;
    const items = Array.isArray(orderDetails.items) ? orderDetails.items : [];
    const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
    const discount = Number(orderDetails.couponDiscount) || 0;
    const shipping = items.reduce((sum, item) => sum + (Number(item.shippingCharge) || 0), 0);
    const totalPaid = Number(orderDetails.paidAmount) || Math.max(0, subtotal - discount + shipping);

    const orderId = orderDetails._id || orderDetails.transactionId;
    const placedOn = formatPlacedOn(orderDetails.createdAt);
    const method = orderDetails.paymentMethod
        ? PAYMENT_METHODS[String(orderDetails.paymentMethod).toLowerCase()] || orderDetails.paymentMethod
        : null;
    const status = PAYMENT_STATUS[orderDetails.paymentStatus];
    const isPaid = orderDetails.paymentStatus === 'paid';

    return (
        <div className={`flex items-center justify-center ${LAYOUTS[layout].wrapper}`}>
            <div className={`relative isolate w-full max-w-[68rem] overflow-hidden rounded-3xl lg:flex lg:flex-col border border-white/20 bg-white/10 backdrop-blur-3xl text-left ${LAYOUTS[layout].panel}`}>
       
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close order confirmation"
                        className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-xl border border-white/25 bg-white/10 text-white/85 transition duration-300 hover:border-white/40 hover:bg-white/20 hover:text-white hover:rotate-180 sm:right-5 sm:top-5 ${FOCUS_RING}`}
                    >
                        <FiX aria-hidden="true" className="text-lg" />
                    </button>
                )}

                <div className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
                    <header className="px-4 pb-4 pt-4 lg:shrink-0">
                        <div className="lg:flex lg:items-center lg:justify-between lg:gap-10 lg:pr-12">
                            <div className="min-w-0">
                                <div className="flex items-center justify-start gap-3 pr-10 sm:gap-5 lg:pr-0">
                                    <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-300/50 shadow-[0_0_40px_-8px_rgba(16,185,129,0.6)] sm:h-14 sm:w-14">
                                        <FiCheck aria-hidden="true" strokeWidth={3} className="text-lg sm:text-2xl" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-200 sm:text-[10px]">
                                            {isPaid ? 'Payment successful' : 'Order received'}
                                        </p>
                                        <h2 id={titleId} className="text-lg font-black tracking-tight text-white sm:text-2xl">
                                            Order confirmed
                                        </h2>
                                    </div>
                                </div>
                                <p className="mt-3 max-w-xl text-xs leading-relaxed text-white/90 sm:mt-2 sm:pl-[4.75rem] sm:text-sm">
                                    Thank you for shopping with Torque Block. We&apos;re getting your tyres ready for dispatch, and you can follow every update in My Orders.
                                </p>
                            </div>
                            {showProgress && (
                                <div className="hidden lg:w-[24rem] shrink-0 lg:block">
                                    <ProgressSteps placedOn={placedOn} />
                                </div>
                            )}
                        </div>

                        <dl className="mt-4 grid grid-cols-2 rounded-2xl border border-white/20 bg-black/15 lg:grid-cols-3">
                            <MetaItem label="Order ID" className="col-span-2 border-b border-white/20 lg:col-span-1 lg:border-b-0 lg:border-r">
                                <span className="min-w-0 truncate font-mono text-[10px] lg:text-[13px] tracking-tight" title={orderId}>{orderId}</span>
                                {orderId && <CopyOrderId value={orderId} />}
                            </MetaItem>
                            <MetaItem label="Placed on" className="border-r border-white/20">
                                <span className=" text-xs lg:text-sm">{placedOn || 'Just now'}</span>
                            </MetaItem>
                            <MetaItem label="Payment">
                                <span className="text-xs lg:text-sm">{method || '—'}</span>
                                {status && (
                                    <span className={`shrink-0 rounded-full text-xs lg:text-sm border px-2 py-0.5  font-bold uppercase tracking-widest ${status.className}`}>
                                        {status.label}
                                    </span>
                                )}
                            </MetaItem>
                        </dl>
                    </header>

                    <div className="grid grid-cols-1 border-t border-white/20 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_30rem] lg:grid-rows-[minmax(0,1fr)]">
                        <section aria-labelledby="order-summary-heading" className="flex flex-col gap-4 px-4 pt-5 lg:min-h-0 lg:pr-0 lg:pt-0">
                            {showProgress && (
                                <div className="lg:hidden">
                                    <ProgressSteps placedOn={placedOn} />
                                </div>
                            )}

                            <div className=" lg:flex lg:min-h-0 lg:flex-col">
                                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 py-3 sm:px-5">
                                    <h3 id="order-summary-heading" className="text-xs font-black uppercase tracking-[0.2em] text-white">Order summary</h3>
                                    <span className="text-xs font-semibold text-white/70">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                                </div>

                                {items.length > 0 && (
                                    <ul className="custom-scroll custom-scroll-visible divide-y divide-white/10  sm:px-5 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
                                        {items.map((item, index) => (
                                            <li key={item._id || `${item.productName}-${index}`} className="flex items-center gap-3 py-3.5">
                                                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/20 bg-white/10 text-xl text-white/80">
                                                    {item.image ? (
                                                        <CustomImage
                                                            src={item.image}
                                                            alt=""
                                                            width={44}
                                                            height={44}
                                                            sizes="44px"
                                                            fallback="/newlogo.webp"
                                                            imageClassName="h-full w-full object-contain p-1"
                                                        />
                                                    ) : (
                                                        <GiTyre />
                                                    )}
                                                </span>
                                                <div className="min-w-0 flex-1 ">
                                                    <p className="line-clamp-2 text-xs lg:text-sm font-semibold leading-snug text-white">{item.productName}</p>
                                                    <p className="mt-0.5 text-xs lg:text-sm text-white/70">
                                                        {[item.size, `Qty ${item.quantity || 1}`].filter(Boolean).join(' · ')}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 text-xs font-bold tabular-nums text-white sm:text-sm">{formatPrice(lineTotal(item))}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="shrink-0 space-y-2 border-t border-white/15 py-4 text-xs sm:px-5 sm:text-sm">
                                    <div className="flex justify-between gap-4 text-white/80">
                                        <dt>Subtotal</dt>
                                        <dd className="tabular-nums text-white">{formatPrice(subtotal)}</dd>
                                    </div>
                                    {discount > 0 && (
                                        <div className="flex justify-between gap-4 text-white/80">
                                            <dt>Offer discount</dt>
                                            <dd className="font-semibold tabular-nums text-emerald-200">−{formatPrice(discount)}</dd>
                                        </div>
                                    )}
                                    <div className="flex justify-between gap-4 text-white/80">
                                        <dt>Delivery</dt>
                                        <dd className={`tabular-nums ${shipping > 0 ? 'text-white' : 'font-semibold text-emerald-200'}`}>
                                            {shipping > 0 ? formatPrice(shipping) : 'Free'}
                                        </dd>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
                                        <dt className="text-sm font-bold text-white">{isPaid ? 'Total paid' : 'Order total'}</dt>
                                        <dd className="text-lg font-black tabular-nums tracking-tight text-orange-400 sm:text-xl">{formatPrice(totalPaid)}</dd>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <aside aria-labelledby="order-referral-heading" className="relative border-t border-white/20 px-4 py-4 sm:p-4 lg:border-l lg:border-t-0 lg:px-6">
                            <div className="rounded-2xl border border-white/20 bg-black/75 p-3 sm:p-4">
                                <p className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-orange-500 sm:text-[10px]">
                                    <IoSparkles aria-hidden="true" className="text-xs drop-shadow-[0_0_6px_rgba(249,115,22,0.9)]" />
                                    Refer &amp; Earn
                                </p>
                                <h3 id="order-referral-heading" className="mt-1.5 text-base font-black tracking-tight text-white sm:mt-2 sm:text-xl">
                                    Ride together. Earn together.
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-white/85 sm:mt-1.5 sm:text-sm">
                                    Share your code with riding buddies. They save up to {formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} on their order, and you earn {EARN_PER_TYRE} for every tyre and {EARN_PER_TUBE} for every tube they buy, added to your wallet on delivery.
                                </p>

                                <ReferralMiniPass className="mt-3 sm:mt-4" />

                                <Link
                                    href={REFER_EARN_HREF}
                                    className={`group mt-3 inline-flex items-center gap-1.5 rounded text-[10px] font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400 sm:mt-4 sm:text-xs`}
                                >
                                    How rewards work
                                    <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                                </Link>
                            </div>
                        </aside>
                    </div>
                </div>

                <footer className="flex shrink-0 flex-col-reverse gap-4 border-t border-white/20 bg-black/10 px-4 py-3 sm:flex-row sm:px-5 sm:py-4 sm:items-center sm:justify-end">                    <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                        <Link
                            href="/orders"
                            className={`flex h-11 items-center justify-center whitespace-nowrap rounded-xl border border-white/30 bg-white/10 px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white/50 hover:bg-white/20 ${FOCUS_RING}`}
                        >
                            View my orders
                        </Link>
                        <Link
                            href="/tyres"
                            className={`group flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-500 px-5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_30px_-12px_rgba(249,115,22,0.9)] transition-colors hover:bg-orange-600 ${FOCUS_RING}`}
                        >
                            Continue shopping
                            <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </footer>
            </div>
        </div>
    );
}
