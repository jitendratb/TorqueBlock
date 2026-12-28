import Breadcrumb from "@/components/atoms/BreadCrumb";
import tyresService from "@/services/tyresService";
import TyresClient from '../../Components/TyresClient';
import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import ProductSchema from "@/components/seo/ProductSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { buildMetadata, pickCanonical } from "@/lib/seo/metadata";
import { withBrand } from "@/utils/productName";

const getTyre = cache(async (slug) => {
    return await tyresService.getTyreBySlug(slug);
});

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const tyre = await getTyre(slug);
    if (!tyre) notFound();

    const brandName = tyre?.brand?.name || '';
    const name = withBrand(brandName, tyre?.productName || tyre?.hero?.title || slug);
    const category = tyre?.categoryId?.name;
    const kw = tyre?.seoKeywords || {};

    const title = tyre?.seo?.metaTitle || tyre?.seo?.title || `${name} Tyre Price, Sizes & Fitment`;
    const description = tyre?.seo?.metaDescription
        || tyre?.seo?.description
        || tyre?.hero?.subtitle
        || `Buy ${name} motorcycle tyres online in India. Check sizes, compatible bikes and price, with delivery across India.`;

    return buildMetadata({
        title,
        description,
        path: pickCanonical(tyre?.seo?.canonicalUrl, `/tyres/${tyre?.identifier || slug}`),
        keywords: [
            tyre?.seo?.focusKeyword,
            kw.primaryKeywords,
            (kw.transactionalKeywords || []).slice(0, 4),
            (kw.geoKeywords || []).slice(0, 3),
            (kw.secondaryKeywords || []).slice(0, 4),
            `${name} price in India`,
            `${name} tyre sizes`,
            brandName && `${brandName} motorcycle tyres`,
            category && `${category} tyres`,
        ],
        images: [...(tyre?.productImages || []), ...(tyre?.gallery || []), tyre?.hero?.heroImage],
        imageAlt: `${name} motorcycle tyre`,
        robots: tyre?.seo?.robots,
    });
}

async function ProductSchemaWithReviews({ product, reviewsPromise }) {
    const reviewData = await reviewsPromise;
    return <ProductSchema product={product} reviewData={reviewData} />;
}

async function Page({ params }) {
    const { slug } = await params;
    const tyre = await getTyre(slug);
    if (!tyre) notFound();

    const displayName = tyre?.productName || tyre?.hero?.title || slug;
    const breadcrumbItems = [
        { label: "Tyres", href: "/tyres" },
        { label: displayName, href: `/tyres/${tyre?.identifier || slug}`, isLast: true },
    ];

    return (
        <div className="">
            <Suspense fallback={null}>
                <ProductSchemaWithReviews product={tyre} />
            </Suspense>
            <BreadcrumbSchema items={breadcrumbItems} />
            <Breadcrumb items={breadcrumbItems} />
            <TyresClient initialData={tyre} />
        </div>
    );
}

export default Page;
