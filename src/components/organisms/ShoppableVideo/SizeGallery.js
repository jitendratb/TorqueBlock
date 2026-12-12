'use client';

import React, { useState } from 'react';
import CustomImage from '@/components/molecules/CustomImage';

export default function SizeGallery({ images, title }) {
    const [active, setActive] = useState(0);
    const current = images[Math.min(active, images.length - 1)] || '';

    return (
        <div className="space-y-2 pb-2 px-4">
            <div className="relative aspect-[4/3] w-full">
                <CustomImage key={current} src={current} alt={`${title} image ${Math.min(active, images.length - 1) + 1}`} fill sizes="400px" imageClassName="object-contain p-6" />
            </div>
            {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide" role="group" aria-label={`${title} images`}>
                    {images.map((src, i) => (
                        <button
                            key={src}
                            type="button"
                            onClick={() => setActive(i)}
                            onMouseEnter={() => setActive(i)}
                            aria-label={`Show image ${i + 1} of ${images.length}`}
                            aria-pressed={i === active}
                            className={`relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden border rounded-lg bg-white/5 transition-all duration-300 ${i === active ? 'border-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]' : 'border-white/15 hover:border-white/40'}`}
                        >
                            <CustomImage src={src} alt="" fill sizes="56px" imageClassName="object-contain" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
