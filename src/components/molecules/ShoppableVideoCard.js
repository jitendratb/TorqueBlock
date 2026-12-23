'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { FiPlay } from 'react-icons/fi';
import CustomImage from '@/components/molecules/CustomImage';
import { formatPrice } from '@/utils/formatPrice';
import { getPreviewSrc, getVideoPoster, getVideoSummary } from '@/utils/shoppableVideo';
import Frost from '@/components/atoms/Frost';

export default function ShoppableVideoCard({ video, onOpen, active = true, className = '' }) {
    const videoRef = useRef(null);
    const summary = useMemo(() => getVideoSummary(video), [video]);
    const poster = getVideoPoster(video);
    const previewSrc = getPreviewSrc(video);

    useEffect(() => {
        const el = videoRef.current;
        if (!el) return;
        if (!active) {
            el.pause();
            const src = el.getAttribute('src');
            if (src) {
                el.dataset.src = src;
                el.removeAttribute('src');
                el.load();
            }
            return;
        }
        if (el.dataset.src && !el.getAttribute('src')) el.setAttribute('src', el.dataset.src);
        if (navigator.connection?.saveData) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const warm = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            warm.disconnect();
            if (el.preload !== 'none') return;
            el.preload = reduceMotion ? 'metadata' : 'auto';
            if (el.readyState === 0 && el.paused) el.load();
        }, { rootMargin: '400px 0px' });
        warm.observe(el);
        if (reduceMotion) return () => warm.disconnect();

        const play = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) el.play().catch(() => { });
            else el.pause();
        }, { threshold: 0.4 });
        play.observe(el);
        return () => {
            warm.disconnect();
            play.disconnect();
        };
    }, [active]);

    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={`Watch ${video?.title || 'video'}${summary.productName ? ` and shop ${summary.productName}` : ''}`}
            className={`group flex w-full cursor-pointer flex-col text-left outline-none ${className}`}
        >
            <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-all duration-300">
                {previewSrc ? (
                    <video
                        ref={videoRef}
                        src={poster ? previewSrc : `${previewSrc}#t=0.1`}
                        poster={poster || undefined}
                        muted
                        loop
                        playsInline
                        preload="none"
                        disablePictureInPicture
                        aria-hidden="true"
                        tabIndex={-1}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                ) : poster ? (
                    <CustomImage src={poster} alt="" fill sizes="(max-width: 640px) 45vw, 240px" imageClassName="object-cover" />
                ) : null}

                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                <Frost under />

                {summary.bestOff > 0 && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-[0_0_12px_rgba(16,185,129,0.45)]">
                        {summary.bestOff}% off
                    </span>
                )}

                <span aria-hidden="true" className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors duration-300 group-hover:bg-orange-500 group-hover:border-orange-500">
                    <FiPlay className="ml-0.5 text-sm" />
                </span>
            </span>

            {summary.image && (
                <span className="relative z-10 mx-auto -mt-8 block h-14 w-14 overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-lg md:h-16 md:w-16">
                    <CustomImage src={summary.image} alt={summary.productName || ''} fill sizes="64px" imageClassName="object-contain" />
                </span>
            )}

            <span className={`block px-1 text-center ${summary.image ? 'mt-2' : 'mt-3'}`}>
                <span className="line-clamp-2 text-sm font-bold leading-snug text-white [.light-mode_&]:text-zinc-900 md:text-[15px]">
                    {video?.title}
                </span>
                {summary.fromPrice > 0 && (
                    <span className="mt-1 block text-xs font-medium text-zinc-400">
                        From <span className="font-black text-orange-400">{formatPrice(summary.fromPrice)}</span>
                    </span>
                )}
            </span>
        </button>
    );
}
