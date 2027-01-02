import Link from 'next/link';
import { FiChevronRight } from 'react-icons/fi';
import { IoGiftOutline } from 'react-icons/io5';
import { twMerge } from 'tailwind-merge';
import { REFERRAL_MAX_EARNING, REFER_EARN_HREF, formatMoney } from './referralUtils';

export default function ReferEarnPill({ className, compact = false, onClick }) {
    return (
        <Link
            href={REFER_EARN_HREF}
            onClick={onClick}
            aria-label={`Refer & Earn: you and your friend get ${formatMoney(REFERRAL_MAX_EARNING)} guaranteed`}
            className={twMerge('group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-xl bg-zinc-950/85 py-1.5 pl-1.5 pr-2 shadow-[0_8px_20px_-8px_rgba(249,115,22,0.55)] ring-1 ring-inset ring-orange-500/50 backdrop-blur-md transition duration-300 hover:scale-[1.03] hover:ring-orange-400 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500', className)}
        >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <span className="animate-pass-sheen block h-full w-full bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.14)_50%,transparent_65%)]" />
            </span>

            <span aria-hidden="true" className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 text-white">
                <span className="absolute inset-0 rounded-lg bg-orange-500/50 animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] motion-reduce:hidden" />
                <IoGiftOutline className="relative text-sm transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
            </span>

            <span className="flex flex-col leading-none">
                <span className="text-[8px] font-black uppercase tracking-[0.18em] text-orange-400">Refer &amp; Earn</span>
                <span className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap">
                    <span className="bg-gradient-to-r from-orange-300 to-orange-500 bg-clip-text font-display text-[13px] font-bold tracking-tight text-transparent">
                        {formatMoney(REFERRAL_MAX_EARNING)}
                    </span>
                    <span className="text-[9px] font-bold text-white">{compact ? 'off' : 'guaranteed'}</span>
                </span>
                {!compact && (
                    <span className="mt-0.5 whitespace-nowrap text-[8px] font-medium text-white/60">You &amp; your friend</span>
                )}
            </span>

            <FiChevronRight aria-hidden="true" size={13} className="shrink-0 text-white/60 transition duration-300 group-hover:translate-x-0.5 group-hover:text-orange-400" />
        </Link>
    );
}
