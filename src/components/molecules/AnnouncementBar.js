import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { FiAlertTriangle, FiPhoneCall } from 'react-icons/fi';

export const ANNOUNCEMENT_HEIGHT = '2.5rem';

const PHONE_HREF = 'tel:+916366625625';
const PHONE_LABEL = '+91 63666 25625';

export default function AnnouncementBar() {
    return (
        <div
            role="region"
            aria-label="Service announcement"
            style={{ height: ANNOUNCEMENT_HEIGHT }}
            className="relative z-[60] flex w-full items-center justify-center overflow-hidden bg-[#120a04] px-3 text-white"
        >

            <div className="relative flex min-w-0 items-center gap-2 sm:gap-3">
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 p-1 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.25)] sm:px-2.5 sm:py-0.5">
                    <FiAlertTriangle className="animate-pulse text-[13px]" aria-hidden="true" />
                    <span className="hidden text-[9px] font-black uppercase tracking-[0.2em] sm:inline">Service Alert</span>
                </span>

                <p className="flex min-w-0 items-center gap-1.5 text-[11px] md:text-xs">
                    <FaWhatsapp className="shrink-0 text-sm text-green-400" aria-hidden="true" />
                    <span className="truncate">
                        <span className="font-bold text-white sm:hidden">WhatsApp is down</span>
                        <span className="hidden font-bold text-white sm:inline">WhatsApp Business is temporarily unavailable.</span>
                        <span className="hidden text-zinc-400 lg:inline"> For orders &amp; queries, call us directly.</span>
                    </span>
                </p>

                <a
                    href={PHONE_HREF}
                    aria-label={`Call Torque Block on ${PHONE_LABEL}`}
                    className="group inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 text-[11px] font-black tracking-wide text-white shadow-[0_2px_12px_rgba(249,115,22,0.45)] transition-all hover:brightness-110 active:scale-95"
                >
                    <FiPhoneCall className="text-xs transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
                    <span className="hidden sm:inline">Call</span>
                    {PHONE_LABEL}
                </a>
            </div>
        </div>
    );
}
