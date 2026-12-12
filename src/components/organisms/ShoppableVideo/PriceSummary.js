import React from 'react';
import { FaShieldAlt } from 'react-icons/fa';
import { formatPrice } from '@/utils/formatPrice';
import { getAvailabilityLabel, getSizePricing, sortFrontFirst } from '@/utils/shoppableVideo';
import { CARD_STATUS } from './constants';
import PriceLine from './PriceLine';

export default function PriceSummary({ selected, paired }) {
    const availability = getAvailabilityLabel(selected.availability);
    const status = CARD_STATUS[selected.availability];
    const { mrp, sale } = getSizePricing(selected);
    const saved = mrp - sale;
    const pairPricing = paired ? getSizePricing(paired) : null;
    const setTotal = sale + (pairPricing?.sale || 0);
    const setSaved = saved + (pairPricing ? pairPricing.mrp - pairPricing.sale : 0);
    const setLines = paired ? sortFrontFirst([selected, paired]) : [];
    const totalSaved = paired ? setSaved : saved;

    return (
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">{paired ? 'Set Price' : 'Price'}</p>
                    {paired ? (
                        <p className="text-2xl font-black text-white">{formatPrice(setTotal)}</p>
                    ) : sale > 0 ? (
                        <PriceLine size={selected} />
                    ) : (
                        <p className="text-lg font-black text-white">Price on request</p>
                    )}
                    <p className="text-[11px] text-zinc-400">{paired ? 'Set of 2 · Inclusive of all taxes' : 'Inclusive of all taxes'}</p>
                </div>
                {status && (
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${status.tone}`}>
                        <FaShieldAlt className="text-[9px]" aria-hidden="true" />
                        {availability}
                    </span>
                )}
            </div>
            {paired && (
                <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                    {setLines.map((line) => (
                        <li key={line._id} className="flex items-center justify-between gap-3 text-xs">
                            <span className="flex min-w-0 items-center gap-2">
                                <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-zinc-200">{line.position}</span>
                                <span className="truncate font-bold text-white">{line.size}</span>
                            </span>
                            <span className="shrink-0 font-black text-orange-400">{formatPrice(getSizePricing(line).sale)}</span>
                        </li>
                    ))}
                </ul>
            )}
            {totalSaved > 0 && (
                <p className="mt-3 border-t border-white/10 pt-3 text-xs font-bold text-emerald-400">
                    You save {formatPrice(totalSaved)} {paired ? 'on this set' : 'on this tyre'}
                </p>
            )}
        </div>
    );
}
