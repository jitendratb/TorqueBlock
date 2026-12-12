import React from 'react';
import shoppableVideoService from '@/services/shoppableVideoService';
import ShoppableVideosClient from './ShoppableVideosClient';
import ShoppableVideoSchema from '@/components/seo/ShoppableVideoSchema';
import { getOppositePosition, isSizeBuyable, toImageUrls } from '@/utils/shoppableVideo';

const toBrand = (brand) => (brand && typeof brand === 'object' ? { _id: brand._id, name: brand.name } : brand);

const toOppositeSize = (size, family) => ({
    _id: size._id,
    identifier: size.identifier,
    sku: size.sku,
    size: size.size,
    tubeType: size.tubeType,
    position: size.position,
    price: size.price,
    discount: size.discount,
    availability: size.availability,
    hero: size.hero?.title ? { title: size.hero.title } : undefined,
    availableTyres: { _id: family._id, identifier: family.identifier, productName: family.productName },
});

const getOppositeSizes = (size) => {
    const target = getOppositePosition(size.position);
    if (!target) return [];
    return (size.availableTyres.sizesIds || [])
        .filter((other) => other?._id && other.isActive !== false && String(other.position || '').toUpperCase() === target)
        .map((other) => toOppositeSize(other, size.availableTyres));
};

const toSize = (size) => ({
    _id: size._id,
    identifier: size.identifier,
    sku: size.sku,
    size: size.size,
    tubeType: size.tubeType,
    position: size.position,
    price: size.price,
    discount: size.discount,
    availability: size.availability,
    sizeSpecificImages: toImageUrls(size.sizeSpecificImages),
    hero: size.hero?.title ? { title: size.hero.title } : undefined,
    oppositeSizes: getOppositeSizes(size),
    availableTyres: {
        _id: size.availableTyres._id,
        identifier: size.availableTyres.identifier,
        productName: size.availableTyres.productName,
        hero: size.availableTyres.hero?.title ? { title: size.availableTyres.hero.title } : undefined,
        brand: toBrand(size.availableTyres.brand),
        categoryId: size.availableTyres.categoryId?.name ? { name: size.availableTyres.categoryId.name } : undefined,
        productImages: toImageUrls(size.availableTyres.productImages),
    },
});

const toFamily = (family) => ({
    _id: family._id,
    identifier: family.identifier,
    productName: family.productName,
    brand: toBrand(family.brand),
    productImages: (family.productImages || []).slice(0, 1),
    startingPrice: family.startingPrice,
});

const getFamilySizes = (families) =>
    (families || [])
        .filter((family) => family?._id)
        .flatMap((family) => (family.sizesIds || [])
            .filter((size) => size?._id && size.isActive !== false)
            .map((size) => toSize({ ...size, availableTyres: family }))
            .filter(isSizeBuyable));

const toClientVideo = (video) => {
    const linkedSizes = (video.products || []).filter((size) => size?._id && size?.availableTyres?._id).map(toSize);
    const familySizes = linkedSizes.length ? [] : getFamilySizes(video.productsFamily);
    return {
    _id: video._id,
    identifier: video.identifier,
    title: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    createdAt: video.createdAt,
    duration: video.duration,
    previewUrl: video.previewUrl,
    hlsUrl: video.hlsUrl,
    videoUrl: video.videoUrl,
    addToCartStatus: video.addToCartStatus,
    products: linkedSizes.length ? linkedSizes : familySizes,
    sizesFromFamily: !linkedSizes.length && familySizes.length > 0,
    productsFamily: (video.productsFamily || []).filter((family) => family?._id).map(toFamily),
    };
};

async function ShoppableVideosSection() {
    const res = await shoppableVideoService.getPublished({ limit: 15 });
    const videos = (res?.data || []).filter((video) => video?.previewUrl || video?.hlsUrl || video?.videoUrl).map(toClientVideo);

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

            <ShoppableVideosClient videos={videos} />
        </section>
    );
}

export default ShoppableVideosSection;
