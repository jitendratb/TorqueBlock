import { siteConfig } from "@/config/site";
import { withBrand } from "@/utils/productName";
import { offerPolicies } from "@/lib/seo/offerPolicies";

const SITE_URL = siteConfig.url;
const DEFAULT_IMAGE = `${SITE_URL}${siteConfig.ogImage}`;

const getImageStr = (img) => typeof img === 'string' ? img : (img?.url || '');
const getImageArr = (imgs) => {
    if (!imgs) return [];
    const arr = Array.isArray(imgs) ? imgs : [imgs];
    return [...new Set(arr.map(getImageStr).filter((url) => /^https?:\/\//.test(url)))];
};

const toPrice = (value) => {
    const num = Number(value);
    return Number.isFinite(num) && num > 0 ? num : null;
};

const SELLER = { "@id": `${SITE_URL}/#organization` };

const availabilityUrl = (value) => {
    switch (value) {
        case "in_stock":
            return "https://schema.org/InStock";
        case "Limited_stock":
            return "https://schema.org/LimitedAvailability";
        case "backorder":
            return "https://schema.org/BackOrder";
        case "preorder":
            return "https://schema.org/PreOrder";
        default:
            return "https://schema.org/OutOfStock";
    }
};

function priceValidUntil() {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
}

function reviewSchema(reviewData) {
    const items = Array.isArray(reviewData?.data) ? reviewData.data : [];
    return items
        .map((r) => {
            const rating = Number(r?.rating || r?.overallRating);
            const body = r?.comment || r?.review || r?.text;
            if (!rating || !body) return null;
            return {
                "@type": "Review",
                reviewRating: { "@type": "Rating", ratingValue: rating, bestRating: 5, worstRating: 1 },
                author: { "@type": "Person", name: r?.user?.name || r?.userName || r?.author || "Verified buyer" },
                reviewBody: body,
                ...(r?.createdAt ? { datePublished: new Date(r.createdAt).toISOString().split('T')[0] } : {}),
            };
        })
        .filter(Boolean)
        .slice(0, 5);
}

export function generateProductSchema(product, reviewData, { path } = {}) {
    if (!product) return null;

    const brandName = product?.brand?.name || (typeof product?.brand === 'string' && !/^[0-9a-f]{24}$/i.test(product.brand) ? product.brand : '');
    const baseName = product?.productName || product?.hero?.title || product?.name;
    const displayName = withBrand(brandName, baseName);

    const displayDescription = product?.aiSearch?.summary
        || product?.hero?.subtitle
        || product?.shortDescription
        || product?.seo?.metaDescription
        || product?.seo?.description
        || product?.description;

    const slug = product?.identifier || product?.slug;
    const url = `${SITE_URL}${path || `/tyres/${slug}`}`;

    const additionalProperty = [];
    const addProperty = (name, value) => {
        if (value === undefined || value === null || value === '') return;
        additionalProperty.push({ "@type": "PropertyValue", name, value: String(value) });
    };

    if (Array.isArray(product?.frontSizes) && product.frontSizes.length > 0) addProperty("Front sizes", product.frontSizes.join(", "));
    if (Array.isArray(product?.rearSizes) && product.rearSizes.length > 0) addProperty("Rear sizes", product.rearSizes.join(", "));
    if (product?.size) addProperty("Size", product.size);
    if (Array.isArray(product?.bestSuitedFor) && product.bestSuitedFor.length > 0) addProperty("Best for", product.bestSuitedFor.join(", "));
    if (Array.isArray(product?.notIdealIf) && product.notIdealIf.length > 0) addProperty("Not ideal if", product.notIdealIf.join(", "));

    if (product?.aiSearch?.quickFacts && typeof product.aiSearch.quickFacts === 'object') {
        Object.entries(product.aiSearch.quickFacts).forEach(([key, value]) => {
            if (typeof value === 'object') return;
            addProperty(key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim(), value);
        });
    }

    if (Array.isArray(product?.specifications)) {
        product.specifications.forEach((spec) => addProperty(spec?.label, spec?.value));
    } else if (product?.specifications && typeof product.specifications === 'object') {
        Object.entries(product.specifications).forEach(([key, value]) => {
            if (typeof value !== 'object') addProperty(key.charAt(0).toUpperCase() + key.slice(1), value);
        });
    }

    if (Array.isArray(product?.compatibleVehicles)) {
        const bikes = product.compatibleVehicles
            .map((vehicle) => vehicle?.bikeModel || (vehicle?.brand && vehicle?.model ? `${vehicle.brand} ${vehicle.model}` : vehicle?.model || vehicle?.name))
            .filter((name) => typeof name === 'string' && name);
        if (bikes.length > 0) addProperty("Compatible motorcycles", [...new Set(bikes)].join(", "));
    }

    const images = getImageArr([
        ...(product?.productImages || []),
        ...(product?.gallery || []),
        ...(product?.productImage || []),
        ...(product?.images || []),
        product?.hero?.heroImage,
        product?.image,
    ]);

    const sizePrices = Array.isArray(product?.sizesIds)
        ? product.sizesIds.map((s) => toPrice(s?.price)).filter(Boolean)
        : [];

    const lowPrice = toPrice(product?.startingPrice)
        || (sizePrices.length > 0 ? Math.min(...sizePrices) : null)
        || toPrice(product?.pricing?.frontTyrePrice)
        || toPrice(product?.pricing?.sellingPrice)
        || toPrice(product?.schemaMarkup?.offersPrice);

    const highPrice = toPrice(product?.endingPrice)
        || (sizePrices.length > 0 ? Math.max(...sizePrices) : null)
        || lowPrice;

    const isAvailable = product?.availability?.inStock !== undefined
        ? product.availability.inStock
        : typeof product?.availability === 'string'
            ? product.availability !== 'out_of_stock'
            : product?.inStock !== false;

    const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${url}#product`,
        name: displayName,
        description: displayDescription,
        image: images.length > 0 ? images.slice(0, 10) : [DEFAULT_IMAGE],
        sku: product?.sku || `TB-${(slug || 'SKU').substring(0, 40)}`,
        category: product?.categoryId?.name || product?.category || "Motorcycle Tyres",
        url,
        ...(brandName ? { brand: { "@type": "Brand", name: brandName } } : {}),
    };

    if (lowPrice) {
        const tubeOnly = Boolean(path?.startsWith("/tubes/"));
        schema.offers = lowPrice !== highPrice
            ? {
                "@type": "AggregateOffer",
                url,
                priceCurrency: product?.schemaMarkup?.currency || product?.pricing?.currency || "INR",
                lowPrice,
                highPrice,
                offerCount: sizePrices.length || 2,
                availability: isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                seller: SELLER,
                ...offerPolicies({ tubeOnly }),
            }
            : {
                "@type": "Offer",
                url,
                priceCurrency: product?.schemaMarkup?.currency || product?.pricing?.currency || "INR",
                price: lowPrice,
                availability: isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                itemCondition: "https://schema.org/NewCondition",
                priceValidUntil: priceValidUntil(),
                seller: SELLER,
                ...offerPolicies({ tubeOnly }),
            };
    }

    const reviews = reviewSchema(reviewData);
    const ratingValue = Number(reviewData?.avgRating?.overall);
    const reviewCount = Number(reviewData?.pagination?.total);
    if (ratingValue && reviewCount > 0) {
        schema.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue,
            bestRating: 5,
            worstRating: 1,
            reviewCount,
        };
    }
    if (reviews.length > 0) schema.review = reviews;

    if (additionalProperty.length > 0) {
        schema.additionalProperty = additionalProperty;
    }

    return schema;
}

export function generateTyreSizeSchema(sizeData, tyreSlug, sizeSlug) {
    if (!sizeData) return null;

    const brandName = sizeData?.availableTyres?.brand?.name || '';
    const productName = sizeData?.availableTyres?.productName || '';
    const displayName = sizeData?.hero?.title
        || `${withBrand(brandName, productName)} ${sizeData?.size || ''}`.trim()
        || 'Motorcycle Tyre';

    const displayDescription = sizeData?.aiSearch?.summary || sizeData?.seo?.metaDescription || sizeData?.hero?.subtitle || sizeData?.description;
    const url = `${SITE_URL}/tyres/${tyreSlug}/${sizeSlug}`;
    const sku = sizeData?.identifier || `TB-${(tyreSlug || 'SKU')}-${(sizeSlug || 'SIZE')}`;

    const additionalProperty = [];
    const addProperty = (name, value, unitText) => {
        if (value === undefined || value === null || value === '') return;
        additionalProperty.push({ "@type": "PropertyValue", name, value: String(value), ...(unitText ? { unitText } : {}) });
    };

    addProperty("Tyre size", sizeData?.size?.trim());
    addProperty("Section width", sizeData?.width, "mm");
    addProperty("Aspect ratio", sizeData?.aspectRatio);
    addProperty("Rim diameter", sizeData?.rimDiameter, "inches");
    addProperty("Position", sizeData?.position);
    addProperty("Load index", sizeData?.loadIndex);
    addProperty("Speed rating", sizeData?.speedIndex);
    if (Array.isArray(sizeData?.tubeType) && sizeData.tubeType.length > 0) {
        addProperty("Tube type", sizeData.tubeType.map((t) => (t === 'TL' ? 'Tubeless' : t === 'TT' ? 'Tube type' : t)).join(", "));
    }

    if (Array.isArray(sizeData?.compatibleVehicles)) {
        const bikes = sizeData.compatibleVehicles
            .map((vehicle) => vehicle?.bikeModel || (vehicle?.brand && vehicle?.model ? `${vehicle.brand} ${vehicle.model}` : vehicle?.name))
            .filter((name) => typeof name === 'string' && name);
        if (bikes.length > 0) addProperty("Compatible motorcycles", [...new Set(bikes)].join(", "));
    }

    const images = getImageArr([
        ...(sizeData?.sizeSpecificImages || []),
        sizeData?.hero?.heroImage,
        ...(sizeData?.availableTyres?.productImages || []),
        sizeData?.availableTyres?.hero?.heroImage,
    ]);

    const price = toPrice(sizeData?.price) || toPrice(sizeData?.pricing?.minPrice);

    const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${url}#product`,
        name: displayName,
        description: displayDescription,
        image: images.length > 0 ? images.slice(0, 10) : [DEFAULT_IMAGE],
        sku,
        category: sizeData?.availableTyres?.categoryId?.name || "Motorcycle Tyres",
        url,
        ...(brandName ? { brand: { "@type": "Brand", name: brandName } } : {}),
    };

    if (price) {
        schema.offers = {
            "@type": "Offer",
            url,
            priceCurrency: sizeData?.currency || "INR",
            price,
            availability: availabilityUrl(sizeData?.availability),
            itemCondition: "https://schema.org/NewCondition",
            priceValidUntil: priceValidUntil(),
            seller: SELLER,
            ...offerPolicies(),
        };
    }

    if (additionalProperty.length > 0) {
        schema.additionalProperty = additionalProperty;
    }

    return schema;
}
