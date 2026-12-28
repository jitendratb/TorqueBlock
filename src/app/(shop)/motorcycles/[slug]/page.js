import React from 'react'
import Breadcrumb from '@/components/atoms/BreadCrumb';
import dynamic from 'next/dynamic';
const BrandModelsClient = dynamic(() => import('../../Components/BikeModelsClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import { cache } from 'react';
import vehicleService from '@/services/vehicleService';
import { notFound } from 'next/navigation';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import BikeSchema from '@/components/seo/BikeSchema';
import { buildMetadata, pickCanonical } from '@/lib/seo/metadata';
import { bikeBrandName, bikeDisplayName, bikeImage, bikeSizes } from '@/lib/seo/bike';


const getBikeBrand = cache(async (slug) => {
    try {
        return await vehicleService.getBrandModels(slug);
    } catch (error) {
        if (error?.response?.status === 404) return null;
        throw error;
    }
});

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const bike = await getBikeBrand(slug);
    if (!bike) notFound();

    const name = bikeDisplayName(bike);
    const brand = bikeBrandName(bike);
    const { front, rear } = bikeSizes(bike);
    const sizeText = [
        front.length ? `front ${front.join(' / ')}` : '',
        rear.length ? `rear ${rear.join(' / ')}` : '',
    ].filter(Boolean).join(', ');

    const title = bike?.seo?.title || `${name} Tyre Size, Price & Best Tyres`;
    const description = bike?.seo?.description
        || bike?.shortDescription
        || `Find the right tyres for the ${name}${sizeText ? ` (${sizeText})` : ''}. Compare compatible tyres and prices, delivered across India.`;

    return buildMetadata({
        title,
        description,
        path: pickCanonical(bike?.seo?.canonical, `/motorcycles/${bike?.identifier || slug}`),
        keywords: [
            bike?.seo?.keywords,
            `${name} tyres`,
            `${name} tyre size`,
            front.length && `${name} front tyre size`,
            rear.length && `${name} rear tyre size`,
            `best tyres for ${name}`,
            `${name} tyre price`,
            front[0] && `${front[0]} tyre`,
            rear[0] && `${rear[0]} tyre`,
            brand && `${brand} bike tyres`,
        ],
        images: [bikeImage(bike), ...(bike?.gallery || [])],
        imageAlt: `${name} tyres`,
    });
}

export default async function BrandPage({ params }) {
    const { slug } = await params;
    const bike = await getBikeBrand(slug);
    if (!bike) notFound();

    const bikeName = bikeDisplayName(bike);
    const breadcrumbItems = [
        { label: 'Motorcycles', href: '/motorcycles' },
        { label: bikeName, href: `/motorcycles/${bike?.identifier || slug}`, isLast: true },
    ];

    return (
        <div className="space-y-4  pb-4">
            <Breadcrumb items={breadcrumbItems} />
            <BrandModelsClient data={bike} />
            <BikeSchema bike={bike} slug={bike?.identifier || slug} />
            <BreadcrumbSchema items={breadcrumbItems} />
        </div>
    )
}
