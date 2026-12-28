import React from 'react';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import compareServiceInstance from '@/services/compareService';
import dynamic from 'next/dynamic';
const CompareClient = dynamic(() => import('./components/CompareClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import WebPageSchema from '@/components/seo/WebPageSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { buildMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ searchParams }) {
  const page = Math.max(1, parseInt((await searchParams)?.page || '1', 10) || 1);
  const title = 'Compare Motorcycle Tyres Side by Side';

  return buildMetadata({
    title: page > 1 ? `${title} – Page ${page}` : title,
    description: 'Compare motorcycle tyres head to head: dry and wet grip, mileage, handling, sizes and prices for Pirelli, Michelin, Metzeler, Bridgestone and more.',
    path: page > 1 ? `/compare?page=${page}` : '/compare',
    keywords: [
      'compare motorcycle tyres',
      'motorcycle tyre comparison India',
      'which motorcycle tyre is better',
      'Pirelli vs Michelin',
      'Michelin vs Metzeler',
      'Pirelli vs Metzeler',
      'Michelin Road 6 vs Pirelli Angel GT II',
      'best sport touring tyre',
      'best superbike tyre',
      'tyre comparison by grip and mileage',
    ],
    imageAlt: 'Compare motorcycle tyres at Torque Block',
  });
}

export default async function ComparePage({ searchParams }) {
    const resolvedParams = await searchParams;
    const page = parseInt(resolvedParams?.page || '1', 10);
    const limit = parseInt(resolvedParams?.limit || '12', 10);

    let initialResponse = null;
    try {
        initialResponse = await compareServiceInstance.getAllCompare({ page, limit });
    } catch (error) {
        console.error("Failed to fetch initial comparisons", error);
    }

    const initialComparisons = initialResponse?.data || [];
    const pagination = initialResponse?.pagination || {};

    const initialPage = pagination?.currentPage || page;
    const initialTotalPages = pagination?.totalPages || 1;
    const initialTotalCount = pagination?.totalItems || 0;

    const breadcrumbItems = [
        { label: 'Compare', isLast: true },
    ];

    const schemaItems = initialComparisons
        .filter((comp) => comp?.identifier)
        .map((comp) => {
            const tyre1Name = comp.tyre1?.productName || comp.tyre1?.name || "";
            const tyre2Name = comp.tyre2?.productName || comp.tyre2?.name || "";
            return {
                name: tyre1Name && tyre2Name ? `${tyre1Name} vs ${tyre2Name}` : comp.identifier.replace(/-/g, ' '),
                url: `/compare/${comp.identifier}`
            };
        });

    return (
        <>
            <WebPageSchema
                type="CollectionPage"
                title="Compare Motorcycle Tyres Side by Side"
                description="Head-to-head motorcycle tyre comparisons covering grip, mileage, handling, sizes and price."
                url={page > 1 ? `/compare?page=${page}` : '/compare'}
                items={schemaItems}
            />
            <BreadcrumbSchema items={[{ label: 'Compare', href: '/compare' }]} />
            <div className="space-y-4 mb-4">
                <Breadcrumb items={breadcrumbItems} />
                <CompareClient
                    initialComparisons={initialComparisons}
                    initialPage={initialPage}
                    initialTotalPages={initialTotalPages}
                    initialTotalCount={initialTotalCount}
                />
            </div>
        </>
    );
}