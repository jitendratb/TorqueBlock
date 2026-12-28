import React from "react";
import Breadcrumb from '@/components/atoms/BreadCrumb';
import CategoryClient from '../Components/CategoryComponents/CategoryClient';
import WebPageSchema from "@/components/seo/WebPageSchema";
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import categoryServiceInstance from "@/services/categoryService";
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Motorcycle Tyres by Riding Style',
    description: 'Shop motorcycle tyres by riding style: super sport, sport touring, dual sport, off-road, cruiser and racing slicks. Compare sizes, brands and prices.',
    path: '/category',
    keywords: [
        'motorcycle tyres by riding style',
        'super sport tyres',
        'sport touring tyres',
        'dual sport tyres',
        'adventure motorcycle tyres',
        'off-road motorcycle tyres',
        'cruiser motorcycle tyres',
        'racing slick tyres',
        'track day tyres India',
        'street motorcycle tyres',
    ],
    imageAlt: 'Motorcycle tyres by riding style at Torque Block',
});

async function Category() {
    const breadcrumbItems = [{ label: 'Category', isLast: true }];

    let categories = [];
    try {
        const data = await categoryServiceInstance.getCategory();
        categories = data;
    } catch (e) {
        console.error('Category fetch failed, using static fallback:', e.message);
    }
    return (
        <div>
            <WebPageSchema
                type="CollectionPage"
                title="Motorcycle Tyres by Riding Style"
                description="Motorcycle tyres grouped by riding style: super sport, sport touring, dual sport, off-road, cruiser and racing slicks."
                url="/category"
                items={(Array.isArray(categories) ? categories : [])
                    .filter((cat) => cat?.slug && cat?.name)
                    .map((cat) => ({ name: `${cat.name} tyres`, url: `/category/${cat.slug}` }))}
            />
            <BreadcrumbSchema items={breadcrumbItems} />
            <Breadcrumb items={breadcrumbItems} />
            <CategoryClient categories={categories} />
        </div>
    );
}

export default Category;