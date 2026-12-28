import React, { cache } from 'react';
import { notFound } from 'next/navigation';
import categoryServiceInstance from '@/services/categoryService';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import WebPageSchema from "@/components/seo/WebPageSchema";
import CategoryDetailsClient from '../../Components/CategoryComponents/CategoryDetailsClient';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { buildMetadata } from '@/lib/seo/metadata';

const getCategory = cache(async (slug) => {
    try {
        return await categoryServiceInstance.getCategoryBySlug(slug);
    } catch (error) {
        if (error?.response?.status === 404) return null;
        throw error;
    }
});

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const category = await getCategory(slug);
    if (!category) notFound();

    const name = category.name || slug;

    return buildMetadata({
        title: category.seo?.metaTitle || category.openGraph?.title || `${name} Motorcycle Tyres`,
        description: category.seo?.metaDescription
            || category.openGraph?.description
            || category.shortDescription
            || `Shop ${name.toLowerCase()} motorcycle tyres online in India. Compare sizes, brands and prices.`,
        path: `/category/${category.slug || slug}`,
        keywords: [
            category.seo?.metaKeywords,
            category.seo?.focusKeyword,
            `${name} tyres`,
            `${name} motorcycle tyres`,
            `best ${name.toLowerCase()} tyres India`,
            `${name} tyre price`,
        ],
        images: [category.openGraph?.image, category.bannerImage, category.image],
        imageAlt: `${name} motorcycle tyres`,
        robots: category.seo?.robots,
    });
}

async function CategoryDetails({ params }) {
    const { slug } = await params;
    const category = await getCategory(slug);

    if (!category) {
        notFound();
    }

    const breadcrumbItems = [
        { label: 'Category', href: '/category' },
        { label: category.name, href: `/category/${category.slug || slug}`, isLast: true }
    ];

    const title = category.seo?.metaTitle || category.openGraph?.title || category.name;
    const description = category.seo?.metaDescription || category.openGraph?.description || category.shortDescription;

    return (
        <div className='flex flex-col gap-4'>
            <WebPageSchema
                type="CollectionPage"
                title={title}
                description={description}
                url={`/category/${category.slug || slug}`}
            />
            <BreadcrumbSchema items={breadcrumbItems} />
            <Breadcrumb items={breadcrumbItems} />
            <CategoryDetailsClient category={category} />
        </div>
    );
}

export default CategoryDetails;
