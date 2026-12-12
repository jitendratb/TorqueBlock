import React from 'react';
import JsonLd from './JsonLd';
import { getFamilyHref, getSizeHref, getSizeImage, getSizePricing, getSizeTitle, getVideoPoster, getVideoSizes, toImageUrls, } from '@/utils/shoppableVideo';

const SITE_URL = 'https://www.torqueblock.com';
const SITE_NAME = 'Torque Block';

const AVAILABILITY = {
    in_stock: 'https://schema.org/InStock',
    preorder: 'https://schema.org/PreOrder',
    backorder: 'https://schema.org/BackOrder',
    out_of_stock: 'https://schema.org/OutOfStock',
};

const toAbsolute = (path) => (!path ? undefined : path.startsWith('http') ? path : `${SITE_URL}${path}`);

const toIsoDuration = (seconds) => {
    const total = Math.round(Number(seconds) || 0);
    if (!total) return undefined;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return `PT${hours ? `${hours}H` : ''}${minutes ? `${minutes}M` : ''}${secs ? `${secs}S` : ''}`;
};

const toBrand = (tyre) => (tyre?.brand?.name ? { '@type': 'Brand', name: tyre.brand.name } : undefined);

const toSizeProduct = (size) => {
    const { sale } = getSizePricing(size);
    const url = toAbsolute(getSizeHref(size));
    return {
        '@type': 'Product',
        name: getSizeTitle(size),
        url,
        image: getSizeImage(size) || undefined,
        brand: toBrand(size.availableTyres),
        category: size.availableTyres?.categoryId?.name,
        offers: sale > 0
            ? {
                '@type': 'Offer',
                price: sale,
                priceCurrency: 'INR',
                availability: AVAILABILITY[size.availability] || AVAILABILITY.in_stock,
                url,
            }
            : undefined,
    };
};

const toFamilyProduct = (sizes) => {
    const tyre = sizes[0].availableTyres;
    const prices = sizes.map((size) => getSizePricing(size).sale).filter((price) => price > 0);
    const url = toAbsolute(getFamilyHref(tyre));
    return {
        '@type': 'Product',
        name: tyre.hero?.title || tyre.productName,
        url,
        image: toImageUrls(tyre.productImages, 1)[0],
        brand: toBrand(tyre),
        category: tyre.categoryId?.name,
        offers: prices.length
            ? {
                '@type': 'AggregateOffer',
                lowPrice: Math.min(...prices),
                highPrice: Math.max(...prices),
                offerCount: prices.length,
                priceCurrency: 'INR',
                url,
            }
            : undefined,
    };
};

const toVideoObject = (video) => {
    const thumbnail = getVideoPoster(video);
    if (!video?.title || !thumbnail || !video.createdAt) return null;

    const sizes = getVideoSizes(video);
    const products = video.sizesFromFamily
        ? (sizes.length ? [toFamilyProduct(sizes)] : [])
        : sizes.slice(0, 10).map(toSizeProduct);
    const productNames = [...new Set(products.map((product) => product.name).filter(Boolean))];

    return {
        '@type': 'VideoObject',
        '@id': `${SITE_URL}/#video-${video.identifier || video._id}`,
        name: video.title,
        description: video.description?.trim()
            || `${video.title}${productNames.length ? ` – watch and shop ${productNames.join(', ')}` : ''} at ${SITE_NAME}.`,
        thumbnailUrl: [thumbnail],
        uploadDate: video.createdAt,
        contentUrl: video.previewUrl || video.videoUrl || undefined,
        duration: toIsoDuration(video.duration),
        publisher: {
            '@type': 'Organization',
            name: SITE_NAME,
            logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.ico` },
        },
        mentions: products.length ? products : undefined,
    };
};

export default function ShoppableVideoSchema({ videos }) {
    const graph = (videos || []).map(toVideoObject).filter(Boolean);
    if (!graph.length) return null;
    return <JsonLd id="shoppable-videos-schema" data={{ '@context': 'https://schema.org', '@graph': graph }} />;
}
