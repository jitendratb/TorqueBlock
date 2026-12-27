const SITE_URL = "https://www.torqueblock.com";
const DEFAULT_IMAGE = "/newLogo.webp";

const getImageStr = (img) => typeof img === 'string' ? img : (img?.url || '');
const getImageArr = (imgs) => {
    if (!imgs) return [];
    const arr = Array.isArray(imgs) ? imgs : [imgs];
    return arr.map(getImageStr).filter(Boolean);
};

export function generateProductSchema(product, reviewData) {
    if (!product) return null;

    const displayName = product?.productName || product?.hero?.title || product?.name;

    const displayDescription = product?.hero?.subtitle
        || product?.shortDescription
        || product?.seo?.description
        || product?.description;

    const productImages = product?.productImages || [];
    const gallery = product?.gallery || [];
    const productImage = product?.productImage || [];
    const heroImg = product?.hero?.heroImage;
    const singleImg = product?.image;

    const mainImage = getImageStr(productImages[0]) || getImageStr(gallery[0]) || getImageStr(productImage[0]) || getImageStr(heroImg) || getImageStr(singleImg) || DEFAULT_IMAGE;

    const brandName = product?.brand?.name || product?.brand || "Torque Block";
    const slug = product?.identifier || product?.slug;

    const additionalProperty = [];

    if (product?.aiSearch?.summary) {
        additionalProperty.push({
            "@type": "PropertyValue",
            name: "AI Summary",
            value: product.aiSearch.summary
        });
    }

    if (product?.bestSuitedFor && Array.isArray(product.bestSuitedFor) && product.bestSuitedFor.length > 0) {
        additionalProperty.push({
            "@type": "PropertyValue",
            name: "Best For",
            value: product.bestSuitedFor.join(", ")
        });
    }

    if (product?.notIdealIf && Array.isArray(product.notIdealIf) && product.notIdealIf.length > 0) {
        additionalProperty.push({
            "@type": "PropertyValue",
            name: "Not Ideal If",
            value: product.notIdealIf.join(", ")
        });
    }

    if (product?.aiSearch?.quickFacts) {
        Object.entries(product.aiSearch.quickFacts).forEach(([key, value]) => {
            additionalProperty.push({
                "@type": "PropertyValue",
                name: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim(), // Convert camelCase to Capitalized Words
                value: value
            });
        });
    }

    if (product?.specifications && Array.isArray(product.specifications)) {
        product.specifications.forEach(spec => {
            if (spec.label && spec.value) {
                additionalProperty.push({
                    "@type": "PropertyValue",
                    name: spec.label,
                    value: spec.value
                });
            }
        });
    }

    if (product?.compatibleVehicles && Array.isArray(product.compatibleVehicles)) {
        product.compatibleVehicles.forEach(vehicle => {
            const bikeName = vehicle?.brand && vehicle?.model
                ? `${vehicle.brand} ${vehicle.model}`
                : (vehicle?.brand || vehicle?.model || vehicle);

            if (bikeName) {
                additionalProperty.push({
                    "@type": "PropertyValue",
                    name: "Compatible Vehicle",
                    value: bikeName
                });
            }
        });
    }

    const allProductImgs = [...productImages, ...gallery, ...productImage];
    const imagesList = allProductImgs.length > 0 ? getImageArr(allProductImgs) : [mainImage];

    const seller = {
        "@type": "Organization",
        "name": "Torque Block",
        "url": SITE_URL
    };

    const priceValidUntil = new Date();
    priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);
    const priceValidUntilStr = priceValidUntil.toISOString().split('T')[0];

    const prices = product?.sizesIds && Array.isArray(product.sizesIds)
        ? product.sizesIds.map(s => s.price).filter(p => typeof p === 'number' && p > 0)
        : [];

    const lowPrice = product?.schemaMarkup?.offersPrice
        || product?.startingPrice
        || (prices.length > 0 ? Math.min(...prices) : null)
        || product?.pricing?.frontTyrePrice
        || product?.pricing?.comboPrice;

    const highPrice = product?.endingPrice
        || (prices.length > 0 ? Math.max(...prices) : null)
        || product?.pricing?.rearTyrePrice
        || product?.pricing?.comboPrice;

    const hasPriceRange = lowPrice && highPrice && lowPrice !== highPrice;

    const isAvailable = product?.availability?.inStock !== undefined
        ? product.availability.inStock
        : (product?.inStock !== false);

    const offers = hasPriceRange ? {
        "@type": "AggregateOffer",
        url: `${SITE_URL}/tyres/${slug}`,
        priceCurrency: product?.schemaMarkup?.currency || "INR",
        lowPrice: lowPrice,
        highPrice: highPrice,
        offerCount: (product?.frontSizes?.length || 0) + (product?.rearSizes?.length || 0) || product?.sizesIds?.length || 1,
        availability: isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        seller: seller,
    } : {
        "@type": "Offer",
        url: `${SITE_URL}/tyres/${slug}`,
        priceCurrency: product?.schemaMarkup?.currency || "INR",
        price: lowPrice || 0,
        availability: isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        priceValidUntil: priceValidUntilStr,
        seller: seller,
    };

    const ratingValue = reviewData?.avgRating?.overall
        || product?.schemaMarkup?.aggregateRating
        || product?.rating
        || product?.avgRating;

    const reviewCount = reviewData?.pagination?.total
        || product?.schemaMarkup?.reviewCount
        || product?.ratingCount
        || product?.reviewsCount;

    const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: displayName,
        description: displayDescription,
        image: imagesList,
        sku: product?.sku || `TB-${(slug || 'SKU').substring(0, 40)}`,
        mpn: product?.mpn || product?.sku || `TB-${(slug || 'MPN').substring(0, 40)}`,
        category: product?.categoryId?.name || product?.category || "Motorcycle Parts",
        url: `${SITE_URL}/tyres/${slug}`,
        brand: { "@type": "Brand", name: brandName },
        offers: offers,
    };

    if (ratingValue && reviewCount && Number(reviewCount) > 0) {
        schema.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: Number(ratingValue),
            bestRating: "5",
            worstRating: "1",
            reviewCount: Number(reviewCount),
        };
    }

    const reviewItems = (reviewData?.data?.length > 0 ? reviewData.data : product?.reviews) || [];
    if (reviewItems.length > 0) {
        schema.review = reviewItems.slice(0, 5).map(r => ({
            "@type": "Review",
            reviewRating: {
                "@type": "Rating",
                ratingValue: r?.rating || r?.overallRating || 5,
                bestRating: "5",
            },
            author: {
                "@type": "Person",
                name: r?.user?.name || r?.userName || r?.author || "Verified Rider",
            },
            reviewBody: r?.comment || r?.review || r?.text || `Excellent grip and performance on ${displayName}.`,
            datePublished: r?.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : undefined,
        }));
    }

    if (additionalProperty.length > 0) {
        schema.additionalProperty = additionalProperty;
    }

    return schema;
}

export function generateTyreSizeSchema(sizeData, tyreSlug, sizeSlug) {
    if (!sizeData) return null;

    const displayName = sizeData?.hero?.title || `${sizeData?.availableTyres?.brand?.name || ''} ${sizeData?.availableTyres?.productName || ''} ${sizeData?.size || ''}`.trim() || 'Motorcycle Tyre';

    const displayDescription = sizeData?.seo?.metaDescription || sizeData?.hero?.subtitle || sizeData?.description;

    const heroImg = getImageStr(sizeData?.hero?.heroImage) || getImageStr(sizeData?.availableTyres?.hero?.heroImage);
    const mainImage = heroImg || getImageArr(sizeData?.availableTyres?.productImages)[0] || DEFAULT_IMAGE;

    const brandName = sizeData?.availableTyres?.brand?.name || "Torque Block";
    const sku = sizeData?.identifier || `TB-${(tyreSlug || 'SKU')}-${(sizeSlug || 'SIZE')}`;

    const additionalProperty = [];

    if (sizeData?.width) {
        additionalProperty.push({ "@type": "PropertyValue", name: "Section Width", value: sizeData.width.toString(), unitText: "mm" });
    }
    if (sizeData?.aspectRatio) {
        additionalProperty.push({ "@type": "PropertyValue", name: "Aspect Ratio", value: sizeData.aspectRatio.toString() });
    }
    if (sizeData?.rimDiameter) {
        additionalProperty.push({ "@type": "PropertyValue", name: "Rim Diameter", value: sizeData.rimDiameter.toString(), unitText: "inches" });
    }
    if (sizeData?.position) {
        additionalProperty.push({ "@type": "PropertyValue", name: "Position", value: sizeData.position });
    }

    if (sizeData?.aiSearch?.summary) {
        additionalProperty.push({ "@type": "PropertyValue", name: "AI Summary", value: sizeData.aiSearch.summary });
    }

    if (sizeData?.compatibleVehicles && Array.isArray(sizeData.compatibleVehicles)) {
        sizeData.compatibleVehicles.forEach(vehicle => {
            const bikeName = vehicle?.brand && vehicle?.model ? `${vehicle.brand} ${vehicle.model}` : vehicle?.name || vehicle;
            if (typeof bikeName === 'string' && bikeName) {
                additionalProperty.push({ "@type": "PropertyValue", name: "Compatible Vehicle", value: bikeName });
            }
        });
    }

    const seller = {
        "@type": "Organization",
        "name": "Torque Block",
        "url": SITE_URL
    };

    const priceValidUntil = new Date();
    priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);

    const offers = {
        "@type": "Offer",
        url: `${SITE_URL}/tyres/${tyreSlug}/${sizeSlug}`,
        priceCurrency: sizeData?.currency || "INR",
        price: sizeData?.price || sizeData?.pricing?.minPrice || 0,
        availability: sizeData?.availability === "in_stock" ? "https://schema.org/InStock"
            : sizeData?.availability === "Limited_stock" ? "https://schema.org/LimitedAvailability"
            : sizeData?.availability === "backorder" ? "https://schema.org/BackOrder"
                : sizeData?.availability === "preorder" ? "https://schema.org/PreOrder"
                    : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        priceValidUntil: priceValidUntil.toISOString().split('T')[0],
        seller: seller,
    };

    const availableImgs = getImageArr(sizeData?.availableTyres?.productImages);
    const sizeImgs = getImageArr(sizeData?.sizeSpecificImages);
    const allSizeImgs = [...sizeImgs, ...availableImgs];
    const imagesList = allSizeImgs.length > 0 ? allSizeImgs : [mainImage];

    const sizeRating = sizeData?.schemaMarkup?.aggregateRating || sizeData?.rating;
    const sizeReviewCount = sizeData?.schemaMarkup?.reviewCount || sizeData?.reviewCount;

    const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: displayName,
        description: displayDescription,
        image: imagesList,
        sku: sku,
        mpn: sku,
        category: sizeData?.availableTyres?.categoryId?.name || "Motorcycle Parts",
        url: `${SITE_URL}/tyres/${tyreSlug}/${sizeSlug}`,
        brand: { "@type": "Brand", name: brandName },
        offers: offers,
    };

    if (sizeRating && sizeReviewCount && Number(sizeReviewCount) > 0) {
        schema.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: Number(sizeRating),
            reviewCount: Number(sizeReviewCount),
        };
    }

    if (additionalProperty.length > 0) {
        schema.additionalProperty = additionalProperty;
    }

    return schema;
}