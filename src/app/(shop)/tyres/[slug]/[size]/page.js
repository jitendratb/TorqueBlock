import React, { cache } from 'react'
import tyresService from '@/services/tyresService';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import { formatTitle } from '@/components/atoms/FormatTitle';
import TyresSizeClient from '../../../Components/TyresSizeComponents/TyreSizeClient';
import TyreSizeSchema from '@/components/seo/TyreSizeSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { notFound } from 'next/navigation';
import { buildMetadata, pickCanonical } from '@/lib/seo/metadata';
import { sizeSlugFromIdentifier } from '@/lib/seo/urls';
import { withBrand } from '@/utils/productName';

const getTyreSize = cache(async (slug, size) => {
    return await tyresService.getTyreBySize(`${slug}-${size}`);
});

const canonicalPath = (sizeData, slug, size) => {
    const tyreSlug = sizeData?.availableTyres?.identifier || slug;
    const sizeSlug = sizeSlugFromIdentifier(sizeData?.identifier, tyreSlug) || size;
    return `/tyres/${tyreSlug}/${sizeSlug}`;
};

export async function generateMetadata({ params }) {
    const { slug, size } = await params;
    const sizeData = await getTyreSize(slug, size);
    if (!sizeData) notFound();

    const tyre = sizeData?.availableTyres || {};
    const brandName = tyre?.brand?.name || '';
    const productName = withBrand(brandName, tyre?.productName || formatTitle(slug));
    const sizeLabel = String(sizeData?.size || size).trim();
    const position = sizeData?.position || '';
    const name = `${productName} ${sizeLabel}`.trim();
    const kw = sizeData?.seoKeywords || {};

    const title = sizeData?.seo?.metaTitle
        || sizeData?.hero?.title
        || `${name}${position ? ` ${position}` : ''} Tyre Price in India`;
    const description = sizeData?.seo?.metaDescription
        || sizeData?.hero?.subtitle
        || sizeData?.description
        || `Buy the ${name}${position ? ` ${position.toLowerCase()}` : ''} motorcycle tyre online in India. Check price, specifications and compatible bikes.`;

    return buildMetadata({
        title,
        description,
        path: pickCanonical(sizeData?.seo?.canonicalUrl, canonicalPath(sizeData, slug, size)),
        keywords: [
            kw.primaryKeywords,
            (kw.transactionalKeywords || []).slice(0, 4),
            (kw.longTailKeywords || []).slice(0, 4),
            (kw.geoKeywords || []).slice(0, 3),
            `${name} price`,
            `${sizeLabel} motorcycle tyre`,
            position && `${sizeLabel} ${position.toLowerCase()} tyre`,
            brandName && `${brandName} ${sizeLabel} tyre`,
        ],
        images: [
            ...(sizeData?.sizeSpecificImages || []),
            sizeData?.hero?.heroImage,
            tyre?.hero?.heroImage,
            ...(tyre?.productImages || []),
        ],
        imageAlt: `${name} motorcycle tyre`,
        robots: sizeData?.seo?.robots,
    });
}

async function Page({ params, searchParams }) {
    const { slug, size } = await params;
    const awaitedSearchParams = await searchParams;
    const opposteProductId = awaitedSearchParams?.opposteProductId;
    const tyreBySize = await getTyreSize(slug, size);
    if (!tyreBySize) notFound();

    const formattedData = tyreBySize;

    const breadcrumbItems = [
        { label: 'Tyres', href: '/tyres' },
        { label: formatTitle(formattedData?.availableTyres?.productName ?? slug), href: `/tyres/${slug}` },
        { label: formatTitle(formattedData?.hero?.title ?? size), href: canonicalPath(formattedData, slug, size) }
    ];

    return (
        <div className="">
            <TyreSizeSchema sizeData={formattedData} tyreSlug={slug} sizeSlug={size} />
            <BreadcrumbSchema items={breadcrumbItems} />
            <Breadcrumb items={breadcrumbItems} />
            <TyresSizeClient initialData={formattedData}  opposteProductId={opposteProductId} />
        </div>
    )
}

export default Page;
