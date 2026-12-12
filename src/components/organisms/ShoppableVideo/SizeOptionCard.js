import React from 'react';
import Link from 'next/link';
import { FaArrowRight, FaCheck, FaMotorcycle, FaShieldAlt } from 'react-icons/fa';
import { formatPrice } from '@/utils/formatPrice';
import { getSizeHref, getSizePricing, getSizeTitle, isSizeBuyable } from '@/utils/shoppableVideo';
import { CARD_STATUS } from './constants';

export default function SizeOptionCard({ size, name, checked, onSelect, onClose, type = 'radio', disabled = false }) {
    const { mrp, sale, percentOff } = getSizePricing(size);
    const status = CARD_STATUS[size.availability];
    const dim = isSizeBuyable(size) ? '' : 'opacity-60';
    const href = getSizeHref(size);

    return (
        <label className={`group relative flex w-full flex-col rounded-2xl border p-2 text-left transition-all duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-500/70 ${disabled ? 'cursor-not-allowed border-white/10 bg-zinc-900/30' : checked ? 'cursor-pointer border-orange-500 bg-orange-500/10 shadow-[0_0_20px_rgba(249,115,22,0.15)]' : 'cursor-pointer border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/[0.08]'}`}>
            <input
                type={type}
                name={name}
                value={size._id}
                checked={checked}
                disabled={disabled}
                onChange={() => onSelect(size._id)}
                aria-label={[size.size, size.position, sale > 0 ? formatPrice(sale) : '', status?.label].filter(Boolean).join(', ')}
                className="sr-only"
            />

            <span className={`flex w-full items-center gap-2 ${dim}`}>
                <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-all ${checked ? 'border-orange-500 bg-orange-500' : 'border-zinc-600 bg-zinc-950/50'}`}>
                    {checked && <FaCheck className="text-[8px] text-white" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-black tracking-tight text-white">{size.size}</span>
                {size.position && (
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider transition-colors ${checked ? 'border-orange-500/30 bg-orange-500/10 text-orange-400' : 'border-white/40 bg-white/10 text-white/85'}`}>
                        <FaMotorcycle className="text-[10px]" aria-hidden="true" />
                        {size.position}
                    </span>
                )}
            </span>

            {status && (
                <span className={`mt-0.5 flex min-w-0 items-center gap-1 pl-6 text-[9px] font-bold uppercase tracking-wider ${status.text}`}>
                    <FaShieldAlt className="shrink-0 text-[8px]" aria-hidden="true" />
                    <span className="truncate">{status.label}</span>
                </span>
            )}

            <span className="mt-1.5 flex w-full items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                <span className={`flex min-w-0 items-baseline gap-1.5 ${dim}`}>
                    <span className="shrink-0 text-sm font-black text-orange-400">{sale > 0 ? formatPrice(sale) : 'On request'}</span>
                    {percentOff > 0 && (
                        <span className="flex min-w-0 items-baseline gap-1 truncate text-[10px]">
                            <span className="font-semibold text-zinc-500 line-through decoration-red-500/60">{formatPrice(mrp)}</span>
                            <span className="font-bold text-emerald-400">{percentOff}% off</span>
                        </span>
                    )}
                </span>
                {href && (
                    <Link
                        href={href}
                        onClick={onClose}
                        aria-label={`View ${getSizeTitle(size)}`}
                        className="group/view inline-flex shrink-0 items-center gap-1 rounded-md border border-orange-500/40 bg-orange-500/10 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-orange-400 transition-all hover:border-orange-500/70 hover:bg-orange-500/20 hover:text-orange-300"
                    >
                        View
                        <FaArrowRight className="text-[8px] transition-transform group-hover/view:translate-x-0.5" aria-hidden="true" />
                    </Link>
                )}
            </span>
        </label>
    );
}
