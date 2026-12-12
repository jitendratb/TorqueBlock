'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlay, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { CgSpinner } from 'react-icons/cg';
import { getVideoPoster, pickPlayerSrc } from '@/utils/shoppableVideo';

export default function ShoppableVideoPlayer({ video, muted, onMutedChange, active = true, preload = true, onReady }) {
    const videoRef = useRef(null);
    const barRef = useRef(null);
    const mutedRef = useRef(muted);
    const activeRef = useRef(active);
    const triedRef = useRef(new Set());
    const [paused, setPaused] = useState(false);
    const [buffering, setBuffering] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        mutedRef.current = muted;
        if (videoRef.current) videoRef.current.muted = muted;
    }, [muted]);

    useEffect(() => {
        const el = videoRef.current;
        return () => {
            if (!el) return;
            el.pause();
            el.removeAttribute('src');
            el.load();
        };
    }, [video]);

    useEffect(() => {
        const el = videoRef.current;
        if (!el || !(active || preload) || el.getAttribute('src')) return;
        el.src = pickPlayerSrc(el, video);
        el.load();
    }, [video, active, preload]);

    useEffect(() => {
        activeRef.current = active;
        const el = videoRef.current;
        if (!el) return;
        if (!active) {
            el.pause();
            if (el.currentTime) el.currentTime = 0;
            return;
        }
        el.muted = mutedRef.current;
        el.play().catch(() => {
            if (!activeRef.current) return;
            if (el.muted) {
                setPaused(true);
                setBuffering(false);
                return;
            }
            el.muted = true;
            onMutedChange(true);
            el.play().catch(() => {
                setPaused(true);
                setBuffering(false);
            });
        });
    }, [active, onMutedChange]);

    const togglePlay = useCallback(() => {
        const el = videoRef.current;
        if (!el) return;
        if (el.paused) el.play().catch(() => { });
        else el.pause();
    }, []);

    const handleTimeUpdate = useCallback(() => {
        const el = videoRef.current;
        if (!el || !barRef.current || !el.duration) return;
        barRef.current.style.transform = `scaleX(${el.currentTime / el.duration})`;
    }, []);

    const handleError = useCallback(() => {
        const el = videoRef.current;
        if (!el) return;
        const current = el.getAttribute('src');
        if (current) triedRef.current.add(current);
        const next = [video?.hlsUrl, video?.previewUrl, video?.videoUrl].find((url) => url && !triedRef.current.has(url));
        if (next) {
            el.src = next;
            if (activeRef.current) el.play().catch(() => { });
            return;
        }
        setBuffering(false);
        setFailed(true);
    }, [video]);

    return (
        <div aria-hidden={!active} className={`absolute inset-0 bg-black transition-opacity duration-150 ${active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <video
                ref={videoRef}
                poster={getVideoPoster(video) || undefined}
                playsInline
                loop
                preload="auto"
                disablePictureInPicture
                onClick={togglePlay}
                onPlay={() => setPaused(false)}
                onPause={() => setPaused(true)}
                onWaiting={() => setBuffering(true)}
                onPlaying={() => {
                    setBuffering(false);
                    if (activeRef.current) onReady?.();
                }}
                onTimeUpdate={handleTimeUpdate}
                onError={handleError}
                className="h-full w-full cursor-pointer object-cover landscape:object-contain lg:object-contain"
            />

            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-white/15">
                <div ref={barRef} className="h-full origin-left scale-x-0 bg-orange-500 transition-transform duration-300 ease-linear" />
            </div>

            {!active ? null : failed ? (
                <p className="absolute inset-0 m-auto h-fit w-fit rounded-full bg-black/60 px-4 py-2 text-xs font-bold text-white">
                    This video could not be played
                </p>
            ) : paused && !buffering ? (
                <button
                    type="button"
                    onClick={togglePlay}
                    aria-label="Play video"
                    className="absolute inset-0 m-auto grid h-16 w-16 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-transform hover:scale-105"
                >
                    <FiPlay className="ml-1 text-2xl" />
                </button>
            ) : buffering ? (
                <CgSpinner aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto animate-spin text-4xl text-white/80" />
            ) : null}

            {active && <button
                type="button"
                onClick={() => onMutedChange(!muted)}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                aria-pressed={muted}
                className="absolute left-3 top-4 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-orange-500 lg:left-auto lg:right-3"
            >
                {muted ? <FiVolumeX className="text-lg" /> : <FiVolume2 className="text-lg" />}
            </button>}
        </div>
    );
}
