"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { FiAlertTriangle, FiCheck, FiCheckCircle, FiClock, FiCreditCard, FiLoader, FiLock, FiPhone, FiShield } from 'react-icons/fi';
import { GiTyre } from 'react-icons/gi';
import TorqueBlockApi from '@/lib/api';
import { siteConfig } from '@/config/site';
import { loadGokwik } from '@/utils/loadGokwik';
import { formatPrice } from '@/utils/formatPrice';
import CustomImage from '@/components/molecules/CustomImage';
import OrderSuccessView from '@/app/(shop)/Components/Checkout/OrderSuccessView';

const SUPPORT_DIGITS = siteConfig.phone.replace(/\D/g, '');

const CARD = 'rounded-2xl border border-white/10 bg-white/10 backdrop-blur-xl';
const LABEL = 'text-[11px] font-medium uppercase tracking-wider text-white/50';
const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19]';
const PAY_METHODS = ['UPI', 'Cards', 'Net banking', 'Wallets'];
const BUSY_STATUSES = ['starting', 'open', 'confirming'];
const HOUR_MS = 60 * 60 * 1000;

const STATUS_PILLS = {
    ready: { label: 'Awaiting payment', tone: 'border-amber-300/25 bg-amber-400/10 text-amber-100', icon: FiClock, iconClass: 'text-amber-300' },
    starting: { label: 'Opening checkout', tone: 'border-sky-300/25 bg-sky-400/10 text-sky-100', icon: FiLoader, iconClass: 'text-sky-300 motion-safe:animate-spin' },
    open: { label: 'Checkout open', tone: 'border-sky-300/25 bg-sky-400/10 text-sky-100', icon: FiCreditCard, iconClass: 'text-sky-300' },
    confirming: { label: 'Confirming payment', tone: 'border-emerald-300/25 bg-emerald-400/10 text-emerald-100', icon: FiLoader, iconClass: 'text-emerald-300 motion-safe:animate-spin' },
    'pending-confirmation': { label: 'Payment received', tone: 'border-emerald-300/25 bg-emerald-400/10 text-emerald-100', icon: FiCheckCircle, iconClass: 'text-emerald-300' },
};

const PROGRESS_STEPS = ['Review order', 'Pay securely', 'Order confirmed'];
const PROGRESS_INDEX = { ready: 0, starting: 1, open: 1, confirming: 1, 'pending-confirmation': 2 };

const STATUS_MESSAGES = {
    starting: 'Opening secure checkout.',
    open: 'Secure checkout is open.',
    confirming: 'Confirming your payment.',
    'pending-confirmation': 'Payment received. Your order is being confirmed.',
};

const expiryFormatter = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
});

const formatExpiry = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? expiryFormatter.format(date) : null;
};

const formatRemaining = (ms) => {
    const totalMinutes = Math.max(1, Math.floor(ms / 60000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
};

const displayName = (name) => {
    const text = String(name || '').trim();
    return text && text === text.toUpperCase()
        ? text.toLowerCase().replace(/(^|\s)\S/g, (char) => char.toUpperCase())
        : text;
};

const itemTitle = (item) => item.productId?.hero?.title || (item.tubeId ? item.productName : [item.productName, item.size].filter(Boolean).join(' '));

const itemImage = (item) => {
    if (item.tubeId) return (item.tubeId.images?.find((image) => image.isPrimary) || item.tubeId.images?.[0])?.url || null;
    const size = item.productId || {};
    return size.sizeSpecificImages?.[0]?.imageUrl || size.availableTyres?.productImages?.[0] || size.hero?.heroImage || null;
};

const lineQuantity = (item) => Number(item.quantity) || 1;

const unitMrp = (item) => Math.max(
    Number(item.productId?.price) || 0,
    Number(item.tubeId?.pricing?.mrp) || 0,
    Number(item.tubeId?.pricing?.sellingPrice) || 0,
    Number(item.price) || 0,
);

const toOrderDetails = (sale) => ({
    _id: sale.order?._id,
    paymentMethod: sale.order?.paymentMethod || 'GoKwik',
    paymentStatus: 'paid',
    paidAmount: sale.total,
    createdAt: sale.order?.createdAt,
    items: (sale.items || []).map((item) => ({
        productName: itemTitle(item),
        quantity: lineQuantity(item),
        unitPrice: item.price,
        totalPrice: (Number(item.price) || 0) * lineQuantity(item),
        image: itemImage(item),
    })),
});

function Spinner() {
    return <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />;
}

function StatusPill({ status }) {
    const pill = STATUS_PILLS[status];
    if (!pill) return null;
    const Icon = pill.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${pill.tone}`}>
            <Icon aria-hidden="true" className={`shrink-0 text-xs ${pill.iconClass}`} />
            {pill.label}
        </span>
    );
}

function PayButton({ status, total, compact = false, onPay, onRecheck }) {
    const isPending = status === 'pending-confirmation';
    const isBusy = BUSY_STATUSES.includes(status);
    const label = status === 'confirming' ? 'Confirming payment…'
        : status === 'open' ? 'Checkout is open…'
        : status === 'starting' ? 'Opening checkout…'
        : isPending ? 'Check payment status'
        : compact ? 'Pay securely' : `Pay ${formatPrice(total)}`;

    return (
        <button
            type="button"
            onClick={isPending ? onRecheck : onPay}
            disabled={isBusy}
            className={`flex h-12 w-full min-w-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${isPending
                ? 'border border-white/15 bg-white/10 text-white hover:bg-white/15'
                : 'bg-orange-500 text-white shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] hover:bg-orange-400 active:bg-orange-600 disabled:bg-orange-500/60'
                } ${FOCUS_RING}`}
        >
            {isBusy ? <Spinner /> : (!isPending && <FiLock aria-hidden="true" className="shrink-0" />)}
            <span className="truncate">{label}</span>
        </button>
    );
}

function ItemRow({ item }) {
    const image = itemImage(item);
    const quantity = lineQuantity(item);
    const price = Number(item.price) || 0;
    const mrp = unitMrp(item);

    return (
        <li className="flex gap-3 py-4 sm:gap-4">
            <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] text-2xl text-white/60 sm:h-16 sm:w-16">
                {image ? (
                    <CustomImage
                        src={image}
                        alt=""
                        width={64}
                        height={64}
                        sizes="64px"
                        fallback="/newlogo.webp"
                        imageClassName="h-full w-full object-contain p-1.5"
                    />
                ) : (
                    <GiTyre />
                )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-medium leading-snug text-white">{itemTitle(item)}</p>
                    <p className="mt-1 text-xs text-white/55">
                        Qty {quantity}{quantity > 1 && ` · ${formatPrice(price)} each`}
                    </p>
                </div>
                <div className="flex shrink-0 items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0.5">
                    <span className="text-sm font-semibold tabular-nums text-white">{formatPrice(price * quantity)}</span>
                    {mrp > price && (
                        <span className="text-xs tabular-nums text-white/40 line-through">
                            <span className="sr-only">MRP </span>{formatPrice(mrp * quantity)}
                        </span>
                    )}
                </div>
            </div>
        </li>
    );
}


function LoadingState() {
    const bar = 'block rounded bg-white/10 motion-safe:animate-pulse';
    return (
        <div aria-busy="true" className="mx-auto grid w-full max-w-5xl gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
            <span className="sr-only">Loading your order</span>
            <div aria-hidden="true" className={`${CARD} space-y-4 p-5 sm:p-6 lg:col-start-1 lg:row-start-1`}>
                <div className="flex items-center gap-3.5">
                    <span className={`${bar} h-11 w-11 rounded-xl`} />
                    <span className="flex-1 space-y-2">
                        <span className={`${bar} h-3 w-40`} />
                        <span className={`${bar} h-6 w-56 max-w-full`} />
                    </span>
                </div>
                <span className={`${bar} h-4 w-3/4`} />
                <span className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((key) => <span key={key} className={`${bar} h-1`} />)}
                </span>
            </div>
            <div aria-hidden="true" className={`${CARD} space-y-4 self-start p-5 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1`}>
                <span className={`${bar} h-3 w-24`} />
                <span className={`${bar} h-9 w-40`} />
                <span className={`${bar} h-11 rounded-xl`} />
                <span className={`${bar} h-12 rounded-xl`} />
            </div>
            <div aria-hidden="true" className={`${CARD} space-y-5 p-5 sm:p-6 lg:col-start-1 lg:row-start-2`}>
                {[0, 1].map((key) => (
                    <span key={key} className="flex gap-4">
                        <span className={`${bar} h-16 w-16 shrink-0 rounded-xl`} />
                        <span className="flex-1 space-y-2 pt-2">
                            <span className={`${bar} h-3.5 w-3/4`} />
                            <span className={`${bar} h-3 w-1/3`} />
                        </span>
                    </span>
                ))}
            </div>
        </div>
    );
}

function LinkProblem({ expired, message }) {
    const Icon = expired ? FiClock : FiAlertTriangle;
    return (
        <div className={`${CARD} mx-auto w-full max-w-md px-6 py-10 text-center`}>
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-400/10 text-amber-200 ring-1 ring-inset ring-amber-300/30">
                <Icon aria-hidden="true" className="text-xl" />
            </span>
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
                {expired ? 'This payment link has expired' : 'We could not find this payment link'}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/60">{message}</p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                <a
                    href={`tel:+${SUPPORT_DIGITS}`}
                    className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-400 ${FOCUS_RING}`}
                >
                    <FiPhone aria-hidden="true" />
                    Call support
                </a>
                <Link
                    href="/tyres"
                    className={`inline-flex h-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] px-5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 ${FOCUS_RING}`}
                >
                    Browse tyres
                </Link>
            </div>
        </div>
    );
}

const handlers = { complete: () => {}, close: () => {}, failure: () => {} };
let eventsBound = false;

const bindEvents = () => {
    if (eventsBound) return;
    eventsBound = true;
    window.gokwikSdk.on('order-complete', () => handlers.complete());
    window.gokwikSdk.on('checkout-close', () => handlers.close());
    window.gokwikSdk.on('checkout-initiation-failure', () => handlers.failure());
};

export default function WalkInCheckoutClient({ token }) {
    const [sale, setSale] = useState(null);
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [now, setNow] = useState(() => Date.now());
    const startedRef = useRef(false);

    const confirmPayment = useCallback(async () => {
        setStatus('confirming');
        window.gokwikSdk?.close?.();
        for (let attempt = 0; attempt < 10; attempt++) {
            try {
                const res = await TorqueBlockApi.get(`/walk-in-sales/checkout/${token}`);
                if (res?.data?.status === 'paid') {
                    setSale(res.data);
                    setStatus('paid');
                    return;
                }
            } catch (err) {
                console.error('Walk-in payment check failed:', err);
            }
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
        setStatus('pending-confirmation');
    }, [token]);

    const openCheckout = useCallback(async () => {
        setStatus('starting');
        setError('');
        try {
            const res = await TorqueBlockApi.post(`/walk-in-sales/checkout/${token}`);
            const { mid, environment, merchantCheckoutId, phoneNumber } = res?.data || {};
            if (!(await loadGokwik(environment))) {
                setError('Payment gateway failed to load. Please refresh the page and try again.');
                setStatus('ready');
                return;
            }

            handlers.complete = confirmPayment;
            handlers.close = () => setStatus((current) => (current === 'open' ? 'ready' : current));
            handlers.failure = () => {
                setError('Could not open checkout. Please try again.');
                setStatus('ready');
            };
            bindEvents();

            setStatus('open');
            window.gokwikSdk.initCheckout({
                environment,
                type: 'merchantInfo',
                mid,
                ...(phoneNumber && { phoneNumber }),
                merchantParams: { merchantCheckoutId },
                landing_page: window.location.href,
                nativeCheckoutUrl: window.location.href,
            });
        } catch (err) {
            const data = err?.response?.data;
            if (data?.data?.status === 'paid') {
                setSale(data.data);
                setStatus('paid');
                return;
            }
            setError(data?.message || 'Failed to start checkout. Please try again.');
            setStatus(err?.response?.status === 410 ? 'expired' : 'ready');
        }
    }, [token, confirmPayment]);

    useEffect(() => {
        if (startedRef.current) return;
        startedRef.current = true;

        (async () => {
            try {
                const res = await TorqueBlockApi.get(`/walk-in-sales/checkout/${token}`);
                const data = res?.data;
                setSale(data);
                if (data?.status === 'paid') setStatus('paid');
                else if (data?.status === 'expired') setStatus('expired');
                else openCheckout();
            } catch (err) {
                setError(err?.response?.data?.message || 'This checkout link is invalid.');
                setStatus('invalid');
            }
        })();
    }, [token, openCheckout]);

    const expiresAtMs = sale?.expiresAt ? new Date(sale.expiresAt).getTime() : NaN;
    const isFinal = ['paid', 'invalid', 'expired'].includes(status);

    useEffect(() => {
        if (!Number.isFinite(expiresAtMs) || isFinal) return;
        const timer = setInterval(() => {
            const current = Date.now();
            setNow(current);
            if (current >= expiresAtMs) setStatus((value) => (value === 'ready' ? 'expired' : value));
        }, 30000);
        return () => clearInterval(timer);
    }, [expiresAtMs, isFinal]);

    if (status === 'paid' && sale) {
        return <OrderSuccessView orderDetails={toOrderDetails(sale)} titleId="walk-in-success-title" showProgress={false} layout="page" />;
    }

    const isProblem = status === 'invalid' || status === 'expired';
    let content;

    if (isProblem) {
        content = (
            <LinkProblem
                expired={status === 'expired'}
                message={error || (status === 'expired'
                    ? 'For your security, payment links stay open for 24 hours. Please ask the store for a new one.'
                    : 'Please check the link with the store, or ask them for a new one.')}
            />
        );
    } else if (!sale) {
        content = <LoadingState />;
    } else {
        const items = sale.items || [];
        const itemCount = items.reduce((sum, item) => sum + lineQuantity(item), 0);
        const mrpTotal = items.reduce((sum, item) => sum + unitMrp(item) * lineQuantity(item), 0);
        const savings = Math.max(0, Math.round((mrpTotal - (Number(sale.total) || 0)) * 100) / 100);
        const expiry = formatExpiry(sale.expiresAt);
        const remaining = Number.isFinite(expiresAtMs) ? expiresAtMs - now : null;
        const expiryText = remaining === null ? 'Valid for a limited time'
            : remaining <= 0 ? 'This link has expired'
            : `Expires in ${formatRemaining(remaining)}`;
        const expiryTone = remaining !== null && remaining <= 0
            ? 'border-rose-300/30 bg-rose-500/10 text-rose-100'
            : remaining !== null && remaining < HOUR_MS
                ? 'border-amber-300/30 bg-amber-500/10 text-amber-100'
                : 'border-white/10 bg-black/20 text-white/75';
        const name = displayName(sale.customerName);
        const payProps = { status, total: sale.total, onPay: openCheckout, onRecheck: confirmPayment };

        content = (
            <>
                <div className="grid w-full gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-4">
                    <header className={`${CARD} p-4 lg:col-start-1 lg:row-start-1`}>
                        <div className="flex items-center gap-3.5">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-500/15 text-orange-300 ring-1 ring-inset ring-orange-400/30">
                                <FiLock aria-hidden="true" className="text-lg" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-white/55">Secure payment request</p>
                                <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Complete your payment</h1>
                            </div>
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-white/70">
                            {name ? <>Hi <span className="font-medium text-white">{name}</span>, the</> : 'The'} Torque Block team has prepared this order for you.
                            {' '}Check the {itemCount === 1 ? 'item' : `${itemCount} items`} below, then pay
                            {' '}<span className="font-medium tabular-nums text-white">{formatPrice(sale.total)}</span> to confirm it.
                        </p>
                    </header>

                    <aside aria-label="Payment" className="flex flex-col gap-4 self-start lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                        <div className={`${CARD} overflow-hidden`}>
                            <div className="p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className={LABEL}>Amount due</span>
                                    <StatusPill status={status} />
                                </div>
                                <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-white">{formatPrice(sale.total)}</p>
                                {savings > 0 && (
                                    <p className="mt-1 text-xs font-medium text-emerald-300">You save {formatPrice(savings)} on MRP</p>
                                )}

                                <div className={`mt-5 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${expiryTone}`}>
                                    <FiClock aria-hidden="true" className="shrink-0 text-sm" />
                                    <span className="font-medium">{expiryText}</span>
                                    {expiry && <span className="ml-auto whitespace-nowrap text-white/45">{expiry}</span>}
                                </div>

                                {error && (
                                    <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-300/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-rose-100">
                                        <FiAlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" />
                                        {error}
                                    </p>
                                )}
                                {status === 'open' && (
                                    <p className="mt-4 rounded-xl border border-sky-300/25 bg-sky-400/10 px-3.5 py-3 text-xs leading-relaxed text-sky-100">
                                        Finish paying in the secure GoKwik window. Keep this page open.
                                    </p>
                                )}
                                {status === 'confirming' && (
                                    <p className="mt-4 rounded-xl border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-3 text-xs leading-relaxed text-emerald-100">
                                        Confirming your payment. Please don&apos;t close this page.
                                    </p>
                                )}
                                {status === 'pending-confirmation' && (
                                    <p className="mt-4 rounded-xl border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-3 text-xs leading-relaxed text-emerald-100">
                                        We&apos;ve received your payment and are confirming it with the store. This can take a minute.
                                    </p>
                                )}

                                <div className="mt-5 hidden lg:block">
                                    <PayButton {...payProps} />
                                </div>
                            </div>
                        </div>
                    </aside>

                    <section aria-labelledby="walk-in-summary-heading" className={`${CARD} lg:col-start-1 lg:row-start-2`}>
                        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
                            <h2 id="walk-in-summary-heading" className="text-sm font-semibold text-white">Order summary</h2>
                            <span className="text-xs text-white/50">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                        </div>

                        <ul className="divide-y divide-white/10 px-5 sm:px-6">
                            {items.map((item, index) => (
                                <ItemRow key={item.productId?._id || item.tubeId?._id || index} item={item} />
                            ))}
                        </ul>

                        <dl className="space-y-2.5 border-t border-white/10 px-5 py-4 text-sm sm:px-6">
                            {savings > 0 && (
                                <>
                                    <div className="flex justify-between gap-4 text-white/60">
                                        <dt>Item total (MRP)</dt>
                                        <dd className="tabular-nums">{formatPrice(mrpTotal)}</dd>
                                    </div>
                                    <div className="flex justify-between gap-4 text-emerald-300">
                                        <dt>Store discount</dt>
                                        <dd className="tabular-nums">−{formatPrice(savings)}</dd>
                                    </div>
                                </>
                            )}
                            <div className={`flex items-end justify-between gap-4 ${savings > 0 ? 'border-t border-white/10 pt-3' : ''}`}>
                                <dt>
                                    <span className="block font-semibold text-white">Total payable</span>
                                    <span className="block text-[11px] text-white/45">Inclusive of all taxes</span>
                                </dt>
                                <dd className="text-xl font-semibold tabular-nums tracking-tight text-white">{formatPrice(sale.total)}</dd>
                            </div>
                        </dl>
                    </section>
                </div>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0B0F19]/90 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur-xl lg:hidden">
                    <div className="mx-auto flex max-w-5xl items-center gap-4">
                        <div className="shrink-0">
                            <p className={LABEL}>Total</p>
                            <p className="text-lg font-semibold tabular-nums text-white">{formatPrice(sale.total)}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                            <PayButton {...payProps} compact />
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <div className={`py-4`}>
            <p role="status" aria-live="polite" className="sr-only">{STATUS_MESSAGES[status] || ''}</p>
            {content}
        </div>
    );
}
