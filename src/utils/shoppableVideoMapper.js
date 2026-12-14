import { getOppositePosition, isSizeBuyable, toImageUrls } from '@/utils/shoppableVideo';

export const SHOPPABLE_VIDEO_PAGE_SIZE = 15;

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

export const toClientVideo = (video) => {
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

export const toClientVideos = (list) =>
    (list || []).filter((video) => video?.previewUrl || video?.hlsUrl || video?.videoUrl).map(toClientVideo);
