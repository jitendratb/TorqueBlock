import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function VideoNavButton({ direction, onClick }) {
    const isPrev = direction === 'prev';
    const Icon = isPrev ? FiChevronLeft : FiChevronRight;

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={isPrev ? 'Previous video' : 'Next video'}
            className={`absolute ${isPrev ? 'left-2 lg:left-6' : 'right-2 lg:right-6'} top-[30%] z-30 grid h-9 w-9 -translate-y-1/2 lg:top-1/2 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-orange-500 lg:h-12 lg:w-12`}
        >
            <Icon className="text-xl lg:text-2xl" />
        </button>
    );
}
