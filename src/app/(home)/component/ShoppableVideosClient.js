'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { preconnect } from 'react-dom';
import dynamic from 'next/dynamic';
import Carousel from '@/components/organisms/Carousel';
import ShoppableVideoCard from '@/components/molecules/ShoppableVideoCard';
import shoppableVideoService from '@/services/shoppableVideoService';
import { SHOPPABLE_VIDEO_PAGE_SIZE, toClientVideos } from '@/utils/shoppableVideoMapper';

const CARD_WIDTH = 'w-[42%] sm:w-[220px] lg:w-[232px]';

const ShoppableVideoModal = dynamic(() => import('@/components/organisms/ShoppableVideoModal'), { ssr: false });

export default function ShoppableVideosClient({ videos: initialVideos, initialHasMore = false }) {
    const [videos, setVideos] = useState(initialVideos || []);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [loadingMore, setLoadingMore] = useState(false);
    const loadingRef = useRef(false);
    const [openIndex, setOpenIndex] = useState(null);
    const handleClose = useCallback(() => setOpenIndex(null), []);

    const loadMore = useCallback(async () => {
        if (loadingRef.current || !hasMore) return;
        loadingRef.current = true;
        setLoadingMore(true);
        const nextPage = page + 1;
        const res = await shoppableVideoService.getPublished({ limit: SHOPPABLE_VIDEO_PAGE_SIZE, page: nextPage });
        if (res?.data) {
            const incoming = toClientVideos(res.data);
            setVideos((prev) => {
                const seen = new Set(prev.map((video) => video._id));
                return [...prev, ...incoming.filter((video) => !seen.has(video._id))];
            });
            setPage(nextPage);
            setHasMore(nextPage < Number(res.totalPages || 0));
        } else {
            setHasMore(false);
        }
        loadingRef.current = false;
        setLoadingMore(false);
    }, [hasMore, page]);

    const openAt = useCallback((index) => {
        setOpenIndex(index);
        if (index >= videos.length - 2) loadMore();
    }, [videos.length, loadMore]);

    const firstSrc = videos?.[0]?.previewUrl || videos?.[0]?.videoUrl;
    if (firstSrc?.startsWith('http')) preconnect(new URL(firstSrc).origin);

    useEffect(() => {
        const warm = () => { import('@/components/organisms/ShoppableVideoModal'); };
        if ('requestIdleCallback' in window) {
            const id = window.requestIdleCallback(warm, { timeout: 4000 });
            return () => window.cancelIdleCallback(id);
        }
        const timer = setTimeout(warm, 2000);
        return () => clearTimeout(timer);
    }, []);

    if (!videos?.length) return null;

    return (
        <>
            <Carousel
                items={videos}
                itemWidth={CARD_WIDTH}
                gap={12}
                onReachEnd={loadMore}
                endThreshold={400}
                showArrows={true}
                showDots={false}
                autoScroll
                paused={openIndex !== null}
                leftArrowClassName="-left-3 p-2"
                rightArrowClassName="-right-3 p-2"
                renderItem={(video, index) => (
                    <ShoppableVideoCard
                        key={video._id}
                        video={video}
                        active={openIndex === null}
                        onOpen={() => openAt(index)}
                    />
                )}
            >
                {loadingMore && (
                    <div aria-hidden="true" className={`flex shrink-0 snap-start flex-col items-center ${CARD_WIDTH}`}>
                        <div className="aspect-[9/16] w-full animate-pulse rounded-2xl border border-white/10 bg-zinc-900/70" />
                        <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-zinc-800" />
                    </div>
                )}
            </Carousel>

            {openIndex !== null && (
                <ShoppableVideoModal
                    videos={videos}
                    index={openIndex}
                    onIndexChange={openAt}
                    onClose={handleClose}
                />
            )}
        </>
    );
}
