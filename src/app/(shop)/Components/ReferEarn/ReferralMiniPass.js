'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiCheck, FiCopy } from 'react-icons/fi';
import { IoGiftOutline } from 'react-icons/io5';
import { useToast } from '@/context/ToastContext';
import { copyText, openWhatsAppShare } from '@/utils/share';
import useMyReferral from './useMyReferral';
import {
    INVITE_URL,
    REFERRAL_MAX_EARNING,
    REFER_EARN_HREF,
    buildInviteMessage,
    formatMoney,
    isReferralActive,
} from './referralUtils';

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const TICKET = 'relative isolate flex h-[4.25rem] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1b2030] via-[#10141f] to-[#07090f] [mask-image:radial-gradient(circle_at_calc(100%_-_4.5rem)_0,transparent_6px,#000_6.5px),radial-gradient(circle_at_calc(100%_-_4.5rem)_100%,transparent_6px,#000_6.5px)] [mask-composite:intersect]';
const STUB = 'relative flex w-[4.5rem] shrink-0 items-center justify-center text-white';
const ORANGE_STUB = 'bg-gradient-to-br from-orange-500 to-orange-600 transition-colors duration-300';
const LABEL = 'text-[9px] font-bold uppercase leading-none md:tracking-[0.25em]';

function Perforation() {
    return (
        <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-2 left-0 w-px [background:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.6)_0_3px,transparent_3px_6px)]"
        />
    );
}

function Glow() {
    return <span aria-hidden="true" className="pointer-events-none absolute -top-12 right-10 -z-10 h-28 w-28 rounded-full bg-orange-500/20 blur-2xl" />;
}

export default function ReferralMiniPass({ className = '' }) {
    const { status, referral } = useMyReferral();
    const toast = useToast();
    const [copied, setCopied] = useState(false);
    const copiedTimer = useRef(null);

    useEffect(() => () => clearTimeout(copiedTimer.current), []);

    const isBusy = status === 'pending' || status === 'loading';
    const isPaused = status === 'ready' && !isReferralActive(referral);
    const isActive = status === 'ready' && !isPaused && Boolean(referral.code);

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

    if (isBusy) {
        return (
            <div aria-busy="true" className={`${TICKET} ${className}`}>
                <span className="sr-only">Loading your referral code</span>
                <span aria-hidden="true" className="flex flex-1 flex-col justify-center gap-2.5 px-4">
                    <span className="block h-2 w-24 animate-pulse rounded bg-white/10" />
                    <span className="block h-5 w-36 animate-pulse rounded-md bg-white/10" />
                </span>
                <span aria-hidden="true" className={`${STUB} bg-white/[0.04]`}>
                    <Perforation />
                </span>
            </div>
        );
    }

    if (isActive) {
        return (
            <div className={`${TICKET} ${className}`}>
                <Glow />
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 pl-4 pr-3">
                    <p className={`${LABEL} text-zinc-500`}>Your referral code</p>
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="min-w-0 select-all bg-gradient-to-r from-white via-orange-50 to-orange-300 bg-clip-text font-display text-base font-bold leading-none tracking-[0.14em] text-transparent min-[360px]:text-lg sm:text-xl sm:tracking-[0.18em]">
                            {referral.code}
                        </span>
                        <button
                            type="button"
                            onClick={handleCopy}
                            aria-label={copied ? 'Referral code copied' : 'Copy referral code'}
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition-colors ${copied
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-orange-500/40 bg-orange-500/10 text-orange-300 hover:border-orange-500 hover:bg-orange-500 hover:text-white'
                                } ${FOCUS_RING}`}
                        >
                            {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                        </button>
                        <span className="sr-only" aria-live="polite">{copied ? 'Referral code copied' : ''}</span>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleWhatsApp}
                    aria-label="Share your referral code on WhatsApp"
                    className={`group ${STUB} ${ORANGE_STUB} flex-col gap-1.5 hover:from-orange-400 hover:to-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white`}
                >
                    <Perforation />
                    <FaWhatsapp aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:scale-110" />
                    <span className="text-[9px] font-black uppercase leading-none tracking-widest">Share</span>
                </button>
            </div>
        );
    }

    return (
        <Link href={REFER_EARN_HREF} className={`group block w-full rounded-2xl ${FOCUS_RING} ${className}`}>
            <span className={TICKET}>
                <Glow />
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4">
                    <span className={`${LABEL} ${isPaused ? 'text-amber-300' : 'text-orange-400'}`}>
                        {isPaused ? 'Referral code paused' : 'Refer & Earn'}
                    </span>
                    <span className="truncate text-sm font-black leading-none text-white">
                        {isPaused ? 'See how to get it back' : `Get ${formatMoney(REFERRAL_MAX_EARNING)} guaranteed`}
                    </span>
                </span>
                <span aria-hidden="true" className={`${STUB} ${ORANGE_STUB} gap-1 group-hover:from-orange-400 group-hover:to-orange-500`}>
                    <Perforation />
                    <IoGiftOutline className="text-lg" />
                    <FiArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
            </span>
        </Link>
    );
}
