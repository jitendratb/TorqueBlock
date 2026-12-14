'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiCheck, FiCopy, FiLock, FiRefreshCw, FiShare2 } from 'react-icons/fi';
import { MdTwoWheeler } from 'react-icons/md';
import useUiStore from '@/stores/uiStore';
import { useToast } from '@/context/ToastContext';
import { copyText, openWhatsAppShare } from '@/utils/share';
import useMyReferral from './useMyReferral';
import {
    INVITE_URL,
    REFERRAL_MAX_EARNING,
    REFERRAL_MAX_FRIEND_DISCOUNT,
    buildInviteMessage,
    formatDiscount,
    formatMoney,
    isReferralActive,
} from './referralUtils';

const CODE_TEXT = 'font-display text-2xl sm:text-[1.75rem] font-bold leading-none tracking-[0.18em]';
const LABEL_TEXT = 'text-[10px] font-bold uppercase leading-none tracking-[0.25em] text-zinc-500';
const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const PRIMARY_BUTTON = `group flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_30px_-12px_rgba(249,115,22,0.9)] transition-colors hover:bg-orange-600 ${FOCUS_RING}`;
const SECONDARY_BUTTON = `flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white/30 hover:bg-white/10 ${FOCUS_RING}`;

function StatusPill({ tone, children }) {
    const tones = {
        active: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
        paused: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        locked: 'border-white/10 bg-white/5 text-zinc-400',
    };
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${tones[tone]}`}>
            {children}
        </span>
    );
}

function Term({ label, value, prefix, accent = false }) {
    return (
        <div className="px-1.5 py-2 text-center sm:px-2">
            <dt className="whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.1em] text-zinc-500 sm:text-[10px] sm:tracking-[0.18em]">{label}</dt>
            <dd className={`mt-0.5 whitespace-nowrap text-sm sm:text-base font-black tracking-tight ${accent ? 'text-orange-400' : 'text-white'}`}>
                {prefix && <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">{prefix}</span>}
                {value}
            </dd>
        </div>
    );
}

function Shimmer({ className }) {
    return <span aria-hidden="true" className={`block animate-pulse rounded-lg bg-white/10 ${className}`} />;
}

export default function ReferralPass({ className = '' }) {
    const { status, referral, error, retry } = useMyReferral();
    const setLoginOpen = useUiStore((state) => state.setLoginOpen);
    const toast = useToast();
    const [copied, setCopied] = useState(false);
    const copiedTimer = useRef(null);

    useEffect(() => () => clearTimeout(copiedTimer.current), []);

    const isReady = status === 'ready';
    const isActive = isReady && isReferralActive(referral) && Boolean(referral.code);
    const isBusy = status === 'pending' || status === 'loading';
    const discount = isReady ? formatDiscount(referral.discountValue, referral.discountCategory) : null;

    const handleCopy = async () => {
        if (await copyText(referral.code)) {
            setCopied(true);
            clearTimeout(copiedTimer.current);
            copiedTimer.current = setTimeout(() => setCopied(false), 2000);
        } else {
            toast.error("Couldn't copy the code");
        }
    };

    const handleWhatsApp = () => {
        openWhatsAppShare(`${buildInviteMessage(referral)}\n${INVITE_URL}`);
    };

    const handleShare = async () => {
        const text = buildInviteMessage(referral);
        if (typeof navigator.share === 'function') {
            try {
                await navigator.share({ title: 'Torque Block referral code', text, url: INVITE_URL });
            } catch (shareError) {
                if (shareError?.name !== 'AbortError') toast.error("Couldn't open sharing");
            }
            return;
        }
        if (await copyText(`${text}\n${INVITE_URL}`)) {
            toast.success('Invite copied. Paste it anywhere to share.');
        } else {
            toast.error("Couldn't copy the invite");
        }
    };


    let codeRow;
    if (isReady) {
        codeRow = (
            <>
                <span className={`${CODE_TEXT} select-all bg-gradient-to-r from-white via-orange-50 to-orange-300 bg-clip-text text-transparent ${isActive ? '' : 'opacity-40'}`}>
                    {referral.code || '— — — —'}
                </span>
                {isActive && (
                    <button
                        type="button"
                        onClick={handleCopy}
                        aria-label={copied ? 'Referral code copied' : 'Copy referral code'}
                        className={`flex h-8 min-w-12 shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 transition-colors ${copied
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-orange-500/40 bg-orange-500/10 text-orange-300 hover:border-orange-500 hover:bg-orange-500 hover:text-white'
                            } ${FOCUS_RING}`}
                    >
                        {copied ? <FiCheck aria-hidden="true" className="text-lg" /> : <FiCopy aria-hidden="true" className="text-lg" />}
                        <span className="hidden text-xs font-bold uppercase tracking-wider sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                )}
                <span className="sr-only" aria-live="polite">{copied ? 'Referral code copied' : ''}</span>
            </>
        );
    } else if (status === 'guest') {
        codeRow = (
            <>
                <span aria-hidden="true" className={`${CODE_TEXT} select-none text-white/30 blur-[6px]`}>TB4X7R2K</span>
                <span className="sr-only">Log in to see your referral code</span>
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300">
                    <FiLock className="text-base" />
                </span>
            </>
        );
    } else if (status === 'error') {
        codeRow = <span className={`${CODE_TEXT} text-white/20`}>— — — —</span>;
    } else {
        codeRow = (
            <>
                <Shimmer className="h-7 w-36 sm:w-44" />
                <Shimmer className="h-9 w-9 sm:w-20" />
            </>
        );
    }

    let details;
    if (isReady) {
        details = (
            <>
                <dl className="grid grid-cols-2 divide-x divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
                    <Term label="Friends get" prefix={discount && 'Up to'} value={discount ? `${REFERRAL_MAX_FRIEND_DISCOUNT}% off` : '—'} />
                    <Term label="You earn" prefix="Up to" value={formatMoney(REFERRAL_MAX_EARNING)} accent />
                </dl>
                {discount && (
                    <p className="mt-2 text-center text-[11px] font-medium text-zinc-400">
                        Friends save up to <span className="font-bold text-orange-300">{REFERRAL_MAX_FRIEND_DISCOUNT}%</span> on tyres and get <span className="font-bold text-orange-300">free delivery</span>.
                    </p>
                )}
                {isActive ? (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <button type="button" onClick={handleWhatsApp} className={SECONDARY_BUTTON}>
                            <FaWhatsapp aria-hidden="true" className="text-lg text-green-400" />
                            WhatsApp
                        </button>
                        <button type="button" onClick={handleShare} className={PRIMARY_BUTTON}>
                            <FiShare2 aria-hidden="true" className="text-base" />
                            Share
                        </button>
                    </div>
                ) : (
                    <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                        <p className="text-xs text-zinc-300">
                            Your referral code is paused right now. Get in touch and we&apos;ll get it back on track.
                        </p>
                        <Link href="/contact" className="group mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200">
                            Contact support
                            <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                )}
            </>
        );
    } else if (status === 'guest') {
        details = (
            <>
                <p className="text-sm font-bold text-white">Your code is one login away</p>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Log in with your mobile number. It&apos;s free, and your code is ready right away.
                </p>
                <button type="button" onClick={() => setLoginOpen(true)} className={`${PRIMARY_BUTTON} mt-3`}>
                    Get my referral code
                    <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </button>
            </>
        );
    } else if (status === 'error') {
        details = (
            <>
                <p role="alert" className="text-xs text-zinc-300">{error}</p>
                <button type="button" onClick={retry} className={`${SECONDARY_BUTTON} mt-3`}>
                    <FiRefreshCw aria-hidden="true" />
                    Try again
                </button>
            </>
        );
    } else {
        details = (
            <>
                <Shimmer className="h-[3.25rem] w-full rounded-xl" />
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <Shimmer className="h-10 rounded-xl" />
                    <Shimmer className="h-10 rounded-xl" />
                </div>
            </>
        );
    }

    return (
        <div
            aria-busy={isBusy}
            className={`relative isolate overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1b2030] via-[#10141f] to-[#07090f] p-4 sm:p-5 [--notch-y:121px] sm:[--notch-y:125px] [mask:radial-gradient(circle_at_0_var(--notch-y),transparent_10px,#000_10.5px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_var(--notch-y),transparent_10px,#000_10.5px)_right/51%_100%_no-repeat] ${className}`}
        >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 -z-10 h-48 w-48 rounded-full bg-orange-500/25 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-16 -z-10 h-40 w-40 rounded-full bg-orange-600/10 blur-3xl" />
            {/* <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-16 bg-[repeating-linear-gradient(-45deg,rgba(249,115,22,0.16)_0_6px,transparent_6px_14px)] [mask-image:linear-gradient(to_left,#000,transparent)]" /> */}
            {/* <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" /> */}
            {/* <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="animate-pass-sheen h-full w-full bg-[linear-gradient(105deg,transparent_42%,rgba(255,255,255,0.07)_50%,transparent_58%)]" />
            </div> */}

            <div className="flex h-5 items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 whitespace-nowrap text-[10px] font-black uppercase tracking-[0.18em] text-orange-400 sm:tracking-[0.3em]">
                    <MdTwoWheeler aria-hidden="true" className="text-sm" />
                    Rider Referral Pass
                </span>
            </div>

            <div className="mt-4 flex h-[3.25rem] flex-col justify-end gap-1.5">
                {isBusy ? <Shimmer className="h-2.5 w-28 rounded" /> : <p className={LABEL_TEXT}>Your referral code</p>}
                <div className="flex h-9 items-center justify-between gap-3">{codeRow}</div>
            </div>

            <div aria-hidden="true" className="-mx-2 flex h-8 items-center">
                <span className="h-px flex-1 border-t border-dashed border-white/20" />
            </div>

            {details}
        </div>
    );
}
