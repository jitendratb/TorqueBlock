'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { preconnect } from 'react-dom';
import dynamic from 'next/dynamic';
import Carousel from '@/components/organisms/Carousel';
import ShoppableVideoCard from '@/components/molecules/ShoppableVideoCard';

const ShoppableVideoModal = dynamic(() => import('@/components/organisms/ShoppableVideoModal'), { ssr: false });

export default function ShoppableVideosClient({ videos }) {
    const [openIndex, setOpenIndex] = useState(null);
    const handleClose = useCallback(() => setOpenIndex(null), []);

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
                itemWidth="w-[42%] sm:w-[220px] lg:w-[232px]"
                gap={12}
                showArrows={true}
                showDots={false}
                leftArrowClassName="-left-3 p-2"
                rightArrowClassName="-right-3 p-2"
                renderItem={(video, index) => (
                    <ShoppableVideoCard
                        key={video._id}
                        video={video}
                        active={openIndex === null}
                        onOpen={() => setOpenIndex(index)}
                    />
                )}
            />

            {openIndex !== null && (
                <ShoppableVideoModal
                    videos={videos}
                    index={openIndex}
                    onIndexChange={setOpenIndex}
                    onClose={handleClose}
                />
            )}
        </>
    );
}
