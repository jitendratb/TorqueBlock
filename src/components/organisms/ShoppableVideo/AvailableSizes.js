import React from 'react';
import Carousel from '@/components/organisms/Carousel';
import AvailableSizeCard from './AvailableSizeCard';

export default function AvailableSizes({ sizes, onAddToCart, onClose, compact }) {
    if (!sizes.length) return null;

    const header = (
        <div className="flex items-center justify-between gap-2">
            <h3 className={`font-black uppercase text-zinc-200 ${compact ? 'text-[10px] tracking-[0.2em]' : 'text-xs tracking-[0.15em]'}`}>Available Sizes</h3>
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                {sizes.length} {sizes.length === 1 ? 'size' : 'sizes'}
            </span>
        </div>
    );

    const carousel = (
        <Carousel
            items={sizes}
            itemWidth="w-[240px]"
            gap={10}
            showArrows={true}
            showDots={false}
            arrowSize={10}
            leftArrowClassName="-left-2 p-1"
            rightArrowClassName="-right-2 p-1"
            className="w-full"
            renderItem={(size) => <AvailableSizeCard key={size._id} size={size} onAddToCart={onAddToCart} onClose={onClose} />}
        />
    );

    if (compact) {
        return (
            <div className="min-w-0 space-y-1.5">
                {header}
                {carousel}
            </div>
        );
    }

    return (
        <section className="space-y-2 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-md">
            {header}
            {carousel}
        </section>
    );
}
