import Link from 'next/link';
import { IoGiftOutline } from 'react-icons/io5';
import { twMerge } from 'tailwind-merge';
import { REFERRAL_MAX_EARNING, REFER_EARN_HREF, formatMoney } from './referralUtils';

export default function ReferEarnPill({ className, compact = false, onClick }) {
    return (
        <Link
            href={REFER_EARN_HREF}
            onClick={onClick}
            aria-label={`Refer & Earn: earn up to ${formatMoney(REFERRAL_MAX_EARNING)}`}
            className={twMerge('group inline-flex items-center gap-2 rounded-full border border-orange-500/60 bg-white/10 py-1 pl-1 pr-3.5 backdrop-blur-md transition duration-300 hover:scale-105 hover:border-orange-500 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500', className)}
        >
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                <IoGiftOutline className="text-sm transition-transform duration-300 group-hover:-rotate-12" />
            </span>
            <span className="flex flex-col">
                <span className="text-[9px] font-black uppercase leading-none tracking-widest text-orange-400">Refer &amp; Earn</span>
                <span className="mt-1 text-[11px] font-bold leading-none text-white">{compact ? 'Up to' : 'Earn up to'} {formatMoney(REFERRAL_MAX_EARNING)}</span>
            </span>
        </Link>
    );
}
