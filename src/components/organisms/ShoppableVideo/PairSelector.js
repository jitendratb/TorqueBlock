'use client';

import React, { useId, useState } from 'react';
import { FiCheck, FiChevronDown } from 'react-icons/fi';
import { FaMotorcycle } from 'react-icons/fa';
import Carousel from '@/components/organisms/Carousel';
import { getOppositePosition, isSizeBuyable } from '@/utils/shoppableVideo';
import SizeOptionCard from './SizeOptionCard';

export default function PairSelector({ selected, paired, onPair, onClose, compact }) {
    const groupId = useId();
    const [open, setOpen] = useState(false);
    const options = selected.oppositeSizes || [];
    if (!options.length) return null;

    const targetLabel = getOppositePosition(selected.position) === 'REAR' ? 'Rear' : 'Front';
    const activeIndex = paired ? options.findIndex((size) => size._id === paired._id) : -1;
    const carousel = (
        <div role="group" aria-labelledby={`${groupId}-pair`} className="min-w-0">
            <Carousel
                items={options}
                itemWidth="w-[240px]"
                gap={10}
                showArrows={true}
                showDots={false}
                arrowSize={10}
                leftArrowClassName="-left-2 p-1"
                rightArrowClassName="-right-2 p-1"
                className="w-full"
                activeIndex={activeIndex >= 0 ? activeIndex : undefined}
                renderItem={(size) => (
                    <SizeOptionCard
                        key={size._id}
                        size={size}
                        name={groupId}
                        type="checkbox"
                        checked={paired?._id === size._id}
                        disabled={!isSizeBuyable(size)}
                        onSelect={onPair}
                        onClose={onClose}
                    />
                )}
            />
        </div>
    );

    if (compact) {
        return (
            <div className="min-w-0 space-y-2">
                <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    aria-expanded={open}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-left transition-colors hover:bg-orange-500/15"
                >
                    <span className="flex min-w-0 items-center gap-2">
                        {paired ? <FiCheck className="shrink-0 text-sm text-emerald-400" aria-hidden="true" /> : <FaMotorcycle className="shrink-0 text-sm text-orange-400" aria-hidden="true" />}
                        <span id={`${groupId}-pair`} className="truncate text-[11px] font-black uppercase tracking-wider text-orange-300">
                            {paired ? `${targetLabel} ${paired.size} added to set` : `Complete your set · add ${targetLabel}`}
                        </span>
                    </span>
                    <FiChevronDown className={`shrink-0 text-orange-300 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && carousel}
            </div>
        );
    }

    return (
        <section className="space-y-2 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-md">
            <header className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                    <h3 id={`${groupId}-pair`} className="bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-xs font-black uppercase tracking-[0.15em] text-transparent">
                        Complete Your Tyre Set
                    </h3>
                    <p className="text-[10px] font-semibold tracking-wide text-zinc-400">
                        Recommended matching <span className="font-bold text-zinc-200">{targetLabel}</span> tyre.
                    </p>
                </div>
                {paired && (
                    <button
                        type="button"
                        onClick={() => onPair(paired._id)}
                        className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                    >
                        Remove
                    </button>
                )}
            </header>
            {carousel}
        </section>
    );
}
