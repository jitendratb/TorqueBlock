import Breadcrumb from "@/components/atoms/BreadCrumb";
import TubesService from "@/services/TubesService";
import dynamic from 'next/dynamic';
const TubesDetailsClient = dynamic(() => import('../../Components/TubesComponents/TubesDetailsClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import { cache } from "react";
import { notFound } from "next/navigation";
import ProductSchema from "@/components/seo/ProductSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { buildMetadata, pickCanonical } from "@/lib/seo/metadata";

const getTube = cache(async (slug) => {
    const response = await TubesService.getTubeById(slug);
    return response?.data?.data || response?.data || response;
});

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const tube = await getTube(slug);
    if (!tube) notFound();

    const name = tube?.name || tube?.productName || slug;
    const size = String(tube?.size || '').trim();
    const brand = typeof tube?.brand === 'string' ? tube.brand : tube?.brand?.name;

    return buildMetadata({
        title: tube?.seo?.metaTitle || tube?.seo?.title || `${name} Price in India`,
        description: tube?.seo?.metaDescription
            || tube?.seo?.description
            || tube?.shortDescription
            || `Buy the ${name} motorcycle inner tube online in India${size ? ` for ${size} tyres` : ''}. Check price and fitment, with delivery across India.`,
        path: pickCanonical(tube?.seo?.canonicalUrl, `/tubes/${tube?.identifier || slug}`),
        keywords: [
            tube?.seo?.keywords,
            size && `${size} tube`,
            size && `${size} motorcycle tube`,
            tube?.wheelSize && `${tube.wheelSize} inch motorcycle tube`,
            brand && brand !== 'Assorted' && `${brand} motorcycle tube`,
            'motorcycle inner tube',
            'bike tyre tube price India',
        ],
        images: [...(tube?.images || []), ...(tube?.productImages || []), tube?.hero?.heroImage],
        imageAlt: `${name} motorcycle inner tube`,
        robots: tube?.seo?.robots,
    });
}

async function TubesDetailsPage({ params }) {
    const { slug } = await params;
    const tube = await getTube(slug);

    if (!tube) {
        notFound();
    }

    const formattedTube = tube;

    const allTubes = await TubesService.getTube({ params: { page: 1, limit: 50 } });
    const otherTubes = (allTubes?.data || [])
        .filter((item) => item._id !== tube._id)
        .sort((a, b) => (b.wheelSize === tube.wheelSize) - (a.wheelSize === tube.wheelSize));

    const canonicalSlug = formattedTube?.identifier || slug;
    const displayName = formattedTube?.productName || formattedTube?.name || formattedTube?.hero?.title || slug;
    const breadcrumbItems = [
        { label: "Tubes", href: "/tubes", },
        { label: displayName, href: `/tubes/${canonicalSlug}`, isLast: true, },
    ];

    return (
        <main className="w-full">
            <Breadcrumb items={breadcrumbItems} />
            <TubesDetailsClient initialData={formattedTube} otherTubes={otherTubes} />
            <ProductSchema product={formattedTube} path={`/tubes/${canonicalSlug}`} />
            <BreadcrumbSchema items={breadcrumbItems} />
        </main>
    );
}

export default TubesDetailsPage;
