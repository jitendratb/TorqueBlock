import React from 'react';
import shoppableVideoService from '@/services/shoppableVideoService';
import ShoppableVideosClient from './ShoppableVideosClient';
import ShoppableVideoSchema from '@/components/seo/ShoppableVideoSchema';
import { SHOPPABLE_VIDEO_PAGE_SIZE, toClientVideos } from '@/utils/shoppableVideoMapper';

async function ShoppableVideosSection() {
    const res = await shoppableVideoService.getPublished({ limit: SHOPPABLE_VIDEO_PAGE_SIZE, page: 1 });
    const videos = toClientVideos(res?.data);
    const hasMore = Number(res?.totalPages) > 1;

    if (!videos.length) return null;

    return (
        <section id="shoppable-videos">
            <ShoppableVideoSchema videos={videos} />
            <div className='flex py-4 flex-col items-center text-center'>
                <div className='flex items-center gap-3'>
                    <span aria-hidden='true' className='h-px w-8 bg-gradient-to-r from-transparent to-orange-500/70 md:w-12' />
                    <span className='text-orange-500 [.light-mode_&]:text-orange-700 text-[10px] font-black uppercase tracking-[0.5em] transition-colors duration-1000'>
                        Watch & Shop
                    </span>
                    <span aria-hidden='true' className='h-px w-8 bg-gradient-to-l from-transparent to-orange-500/70 md:w-12' />
                </div>

                <h2 className='text-2xl md:text-5xl [.light-mode_&]:text-black [.dark-mode_&]:text-white font-black uppercase tracking-tighter text-black transition-colors duration-1000'>
                    Shoppable <span className='text-orange-500 [.light-mode_&]:text-orange-600 transition-colors duration-1000'>Videos</span>
                </h2>
            </div>

            <ShoppableVideosClient videos={videos} initialHasMore={hasMore} />
        </section>
    );
}

export default ShoppableVideosSection;
