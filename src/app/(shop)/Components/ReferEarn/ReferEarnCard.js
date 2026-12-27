"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IoChevronForwardOutline, IoGiftOutline } from 'react-icons/io5';
import { twMerge } from 'tailwind-merge';
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFER_EARN_HREF, formatMoney } from './referralUtils';

export default function ReferEarnCard({ onClick, className }) {
    const pathname = usePathname();

    if (pathname === REFER_EARN_HREF) return null;

    return (
        <Link
            href={REFER_EARN_HREF}
            onClick={onClick}
            className={twMerge('group relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-3 transition-all duration-300 hover:border-orange-500/40 active:scale-95', className)}
        >
            <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-lg text-white shadow-[0_8px_20px_-8px_rgba(249,115,22,0.9)]">
                <IoGiftOutline />
            </span>
            <span className="relative min-w-0 flex-1">
                <span className="block text-[9px] font-black uppercase tracking-widest text-orange-400">Refer &amp; Earn</span>
                <span className="mt-0.5 block text-xs font-black text-white">Earn up to {formatMoney(REFERRAL_MAX_EARNING)}</span>
                <span className="mt-0.5 block text-[10px] font-medium text-zinc-400">
                    Friend gets up to <span className="font-bold text-orange-300">{formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} off</span> + <span className="font-bold text-orange-300">free delivery</span>
                </span>
            </span>
            <span aria-hidden="true" className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 transition-transform duration-300 group-hover:translate-x-0.5">
                <IoChevronForwardOutline className="text-xs" />
            </span>
        </Link>
    );
}
