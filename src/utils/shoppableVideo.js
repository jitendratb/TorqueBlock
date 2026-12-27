const toImageUrl = (img) => (typeof img === 'string' ? img : img?.imageUrl || img?.url || '');

const NOT_BUYABLE = new Set(['backorder', 'out_of_stock']);

const AVAILABILITY_LABELS = {
    in_stock: 'In Stock',
    Limited_stock: 'Limited Stock',
    backorder: 'Available To Order',
    preorder: 'Pre Order',
    out_of_stock: 'Out of Stock',
};

export const getVideoSizes = (video) =>
    (video?.products || []).filter((size) => size?._id && size?.availableTyres?._id);

export const getVideoFamilies = (video) =>
    (video?.productsFamily || []).filter((family) => family?._id);

export const MAX_GALLERY_IMAGES = 8;

export const toImageUrls = (images, max = MAX_GALLERY_IMAGES) =>
    (Array.isArray(images) ? images : images ? [images] : []).map(toImageUrl).filter(Boolean).slice(0, max);

export const getSizeImage = (size) =>
    toImageUrl(size?.sizeSpecificImages?.[0]) || toImageUrl(size?.availableTyres?.productImages?.[0]);

export const getSizeImages = (size) => {
    const urls = [...toImageUrls(size?.sizeSpecificImages), ...toImageUrls(size?.availableTyres?.productImages)];
    return [...new Set(urls)].slice(0, MAX_GALLERY_IMAGES);
};

export const getFamilyImage = (family) => toImageUrl(family?.productImages?.[0]);

export const getSizePricing = (size) => {
    const mrp = Number(size?.price) || 0;
    const discount = Math.min(Math.max(Number(size?.discount) || 0, 0), mrp);
    return {
        mrp,
        sale: mrp - discount,
        percentOff: mrp > 0 ? Math.round((discount / mrp) * 100) : 0,
    };
};

export const getOppositePosition = (position) => {
    const current = String(position || '').toUpperCase();
    if (current === 'FRONT') return 'REAR';
    if (current === 'REAR') return 'FRONT';
    return null;
};

export const isSizeBuyable =(size) => Boolean(size?.price) && !NOT_BUYABLE.has(size?.availability);

export const getAvailabilityLabel = (availability) => AVAILABILITY_LABELS[availability] || '';

export const getSizeHref = (size) => {
    const family = size?.availableTyres?.identifier;
    if (!family) return null;
    const identifier = size?.identifier || '';
    const sizeSlug = identifier.startsWith(`${family}-`)
        ? identifier.slice(family.length + 1)
        : String(size?.size || '').toLowerCase().replace(/[\s/]/g, '-');
    return sizeSlug ? `/tyres/${family}/${sizeSlug}` : `/tyres/${family}`;
};

export const getFamilyHref = (family) => (family?.identifier ? `/tyres/${family.identifier}` : null);

export const getFamilyStartingPrice = (families) => {
    const prices = (families || []).map((family) => Number(family?.startingPrice) || 0).filter((price) => price > 0);
    return prices.length ? Math.min(...prices) : 0;
};

export const getVideoSummary = (video) => {
    const sizes = getVideoSizes(video);
    const families = getVideoFamilies(video);
    const pricing = sizes.map(getSizePricing).filter((p) => p.sale > 0);

    return {
        image: getSizeImage(sizes[0]) || getFamilyImage(families[0]),
        productName: sizes[0]?.availableTyres?.productName || families[0]?.productName || '',
        fromPrice: pricing.length ? Math.min(...pricing.map((p) => p.sale)) : getFamilyStartingPrice(families),
        bestOff: pricing.length ? Math.max(...pricing.map((p) => p.percentOff)) : 0,
    };
};

export const getVideoPoster = (video) => video?.thumbnailUrl || video?.thumbnails?.[0] || '';

export const getPreviewSrc = (video) => video?.previewUrl || video?.videoUrl || '';

export const pickPlayerSrc = (videoEl, video) => {
    if (video?.hlsUrl && videoEl?.canPlayType('application/vnd.apple.mpegurl')) return video.hlsUrl;
    return video?.previewUrl || video?.videoUrl || '';
};

const TUBE_TYPE_LABELS = { TL: 'Tubeless', TT: 'Tube Type' };

export const getTubeLabel = (size) => {
    const type = Array.isArray(size?.tubeType) ? size.tubeType[0] : size?.tubeType;
    return TUBE_TYPE_LABELS[type] || '';
};

export const getSizeTitle = (size) => size?.hero?.title || [size?.availableTyres?.productName, size?.size].filter(Boolean).join(' ');

export const sortFrontFirst = (sizes) =>
    [...sizes].sort((a, b) => (String(a.position).toUpperCase() === 'FRONT' ? -1 : String(b.position).toUpperCase() === 'FRONT' ? 1 : 0));

export const toCartLines = (size) => {
    const tubeTypes = Array.isArray(size.tubeType) ? size.tubeType : size.tubeType ? [size.tubeType] : ['TL'];
    const line = { ...size, selectedTubeType: tubeTypes[0], isOfferItem: false };
    const position = String(size.position || '').toLowerCase();
    const isFront = position.includes('front');
    const isRear = !isFront && position.includes('rear');
    return [isFront ? line : null, isRear ? line : null, !isFront && !isRear ? line : null];
};

export const buildCartSelection = (sizes) => {
    const lines = sizes.filter(Boolean).map(toCartLines);
    const pick = (slot) => lines.map((line) => line[slot]).find(Boolean) || null;
    return { front: pick(0), rear: pick(1), generic: pick(2) };
};
