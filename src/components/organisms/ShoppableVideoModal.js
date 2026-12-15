'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaXmark } from 'react-icons/fa6';
import useBodyScrollLock from '@/hooks/useBodyScrollLock';
import useSwipe from '@/hooks/useSwipe';
import { getVideoFamilies, getVideoSizes, isSizeBuyable } from '@/utils/shoppableVideo';
import ShoppableVideoPlayer from '@/components/organisms/ShoppableVideo/ShoppableVideoPlayer';
import ProductPanel from '@/components/organisms/ShoppableVideo/ProductPanel';
import VideoNavButton from '@/components/organisms/ShoppableVideo/VideoNavButton';
import ReferEarnPill from '@/app/(shop)/Components/ReferEarn/ReferEarnPill';

const FOCUSABLE = 'a[href], button:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ShoppableVideoModal({ videos, index, onIndexChange, onClose }) {
    const video = videos[index];
    const dialogRef = useRef(null);
    const closeRef = useRef(null);
    const [muted, setMuted] = useState(false);
    const [readyIndex, setReadyIndex] = useState(null);
    const [pairing, setPairing] = useState({});

    const sizes = useMemo(() => getVideoSizes(video), [video]);
    const families = useMemo(() => getVideoFamilies(video), [video]);
    const selected = sizes.find(isSizeBuyable) || sizes[0] || null;
    const selectedId = selected?._id;
    const paired = selected?.oppositeSizes?.find((size) => size._id === pairing[selectedId] && isSizeBuyable(size)) || null;
    const handlePair = useCallback((id) => setPairing((prev) => ({ ...prev, [selectedId]: prev[selectedId] === id ? null : id })), [selectedId]);

    const hasPrev = index > 0;
    const saveData = typeof navigator !== 'undefined' && Boolean(navigator.connection?.saveData);
    const playerWindow = (saveData ? [index] : [index - 1, index, index + 1]).filter((i) => i >= 0 && i < videos.length);
    const markReady = useCallback(() => setReadyIndex(index), [index]);
    const hasNext = index < videos.length - 1;
    const goPrev = useCallback(() => { if (index > 0) onIndexChange(index - 1); }, [index, onIndexChange]);
    const goNext = useCallback(() => { if (index < videos.length - 1) onIndexChange(index + 1); }, [index, videos.length, onIndexChange]);

    useBodyScrollLock(true);
    const swipe = useSwipe({ onNext: goNext, onPrev: goPrev });

    useEffect(() => {
        const previousFocus = document.activeElement;
        closeRef.current?.focus({ preventScroll: true });
        return () => previousFocus?.focus?.({ preventScroll: true });
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            if (e.key === 'Tab' && dialogRef.current) {
                const nodes = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((node) => node.offsetParent !== null);
                if (!nodes.length) return;
                const first = nodes[0];
                const last = nodes[nodes.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
                return;
            }
            if (e.target instanceof HTMLSelectElement) return;
            if (e.key === 'ArrowLeft') goPrev();
            else if (e.key === 'ArrowRight') goNext();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose, goPrev, goNext]);

    if (!video) return null;

    console.log('video', video);

    return createPortal(
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={video.title || 'Shoppable video'} className="fixed inset-0 z-[130] flex items-center justify-center">
            <div aria-hidden="true" onClick={onClose} className="absolute inset-0 touch-none bg-white/10 backdrop-blur-md" />

            <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close video"
                className="absolute right-3 top-3 z-30 grid cursor-pointer place-items-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:rotate-90 hover:bg-orange-500 lg:right-6 lg:top-6 h-10 w-10"
            >
                <FaXmark className="text-lg" />
            </button>

            {hasPrev && <VideoNavButton direction="prev" onClick={goPrev} />}
            {hasNext && <VideoNavButton direction="next" onClick={goNext} />}

            <div className="relative z-10 flex h-[100dvh] w-full overflow-hidden  lg:h-[min(88vh,800px)] lg:w-auto lg:rounded-2xl lg:border lg:border-white/10 lg:shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
                <div onTouchStart={swipe.onTouchStart} onTouchEnd={swipe.onTouchEnd} className="relative h-full w-full shrink-0 touch-none lg:aspect-[9/16] lg:w-auto">
                    {playerWindow.map((i) => (
                        <ShoppableVideoPlayer
                            key={videos[i]._id}
                            video={videos[i]}
                            active={i === index}
                            preload={readyIndex === index}
                            onReady={i === index ? markReady : undefined}
                            muted={muted}
                            onMutedChange={setMuted}
                        />
                    ))}

                    <ReferEarnPill onClick={onClose} className="absolute left-3 top-16 z-10 bg-black/40 lg:top-4" />

                    {videos.length > 1 && (
                        <span className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md lg:hidden">
                            {index + 1} / {videos.length}
                        </span>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16 lg:block">
                        <p className="line-clamp-2 text-base font-bold text-white">{video.title}</p>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-16 lg:hidden">
                        <p className="mb-2 line-clamp-2 px-1 text-sm font-bold text-white drop-shadow">{video.title}</p>
                        <ProductPanel video={video} sizes={sizes} families={families} selected={selected} paired={paired} onPair={handlePair} compact onClose={onClose} />
                    </div>
                </div>

                <aside className="hidden h-full w-[380px] shrink-0 flex-col border-l border-white/10 bg-black/10 backdrop-blur-3xl lg:flex xl:w-[400px]">
                    <ProductPanel video={video} sizes={sizes} families={families} selected={selected} paired={paired} onPair={handlePair} onClose={onClose} />
                </aside>
            </div>
        </div>,
        document.body
    );
}
