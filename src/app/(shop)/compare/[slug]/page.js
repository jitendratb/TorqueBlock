import Breadcrumb from '@/components/atoms/BreadCrumb';
import compareServiceInstance from '@/services/compareService';
import { cache } from "react";
import { notFound } from "next/navigation";
import dynamic from 'next/dynamic';
const CompareClient = dynamic(() => import('../../Components/CompareComponents/CompareClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import CompareSchema from '@/components/seo/CompareSchema';
import { buildMetadata } from '@/lib/seo/metadata';

const getCompareDetails = cache(async (slug) => {
  const res = await compareServiceInstance.getByIdCompare(slug);
  return res?.comparisonConnectorModelData?.[0]
});

const parseImageUrl = (img) => {
  if (!img) return '';
  if (typeof img === 'string') return img.trim();
  if (typeof img === 'object' && img !== null) {
    if (typeof img.url === 'string') return img.url.trim();
    if (typeof img.src === 'string') return img.src.trim();

    const numericKeys = Object.keys(img)
      .filter((k) => k !== '_id' && !isNaN(k))
      .sort((a, b) => Number(a) - Number(b));
    if (numericKeys.length > 0) {
      return numericKeys.map((k) => img[k]).join('').trim();
    }
  }
  return '';
};

const tyreNames = (compare, slug) => {
  const parts = (slug || '').split('-vs-');
  return [
    compare?.tyre1?.productName || parts[0]?.replace(/-/g, ' ') || 'Tyre 1',
    compare?.tyre2?.productName || parts[1]?.replace(/-/g, ' ') || 'Tyre 2',
  ];
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const compare = await getCompareDetails(slug);
  if (!compare) notFound();

  const tyre1 = compare?.tyre1;
  const tyre2 = compare?.tyre2;
  const [tyre1Name, tyre2Name] = tyreNames(compare, slug);
  const category = compare?.category;

  const images = [
    tyre1?.productImages?.[0], tyre1?.gallery?.[0], tyre1?.image, tyre1?.hero?.heroImage,
    tyre2?.productImages?.[0], tyre2?.gallery?.[0], tyre2?.image, tyre2?.hero?.heroImage,
  ].map(parseImageUrl).filter(Boolean);

  return buildMetadata({
    title: compare?.seo?.title || `${tyre1Name} vs ${tyre2Name}: Which Tyre Is Better?`,
    description: compare?.seo?.description
      || `Compare ${tyre1Name} vs ${tyre2Name} on dry grip, wet grip, mileage, handling, sizes and price to pick the right tyre for your motorcycle.`,
    path: `/compare/${compare?.identifier || slug}`,
    keywords: [
      `${tyre1Name} vs ${tyre2Name}`,
      `${tyre2Name} vs ${tyre1Name}`,
      `${tyre1Name} or ${tyre2Name}`,
      `${tyre1Name} vs ${tyre2Name} comparison`,
      `${tyre1Name} review`,
      `${tyre2Name} review`,
      `${tyre1Name} price in India`,
      `${tyre2Name} price in India`,
      category && `best ${category.toLowerCase()}`,
      (compare?.compatibleBikes || [])
        .map((bike) => bike?.bikeModel || bike?.modelName)
        .filter(Boolean)
        .slice(0, 4)
        .map((bike) => `best tyres for ${bike}`),
    ],
    images,
    imageAlt: `${tyre1Name} vs ${tyre2Name}`,
  });
}

export default async function CompareDetails({ params }) {
  const { slug } = await params;
  let data = await getCompareDetails(slug);

  if (!data) {
    notFound();
  }

  const [tyre1Name, tyre2Name] = tyreNames(data, slug);

  const breadcrumbItems = [
    { label: 'Compare', href: '/compare' },
    { label: `${tyre1Name} vs ${tyre2Name}`, href: `/compare/${data?.identifier || slug}`, isLast: true },
  ];

  return (
    <div className="space-y-4 mb-4">
      <Breadcrumb items={breadcrumbItems} />
      <CompareClient data={data} slug={slug} />

      <CompareSchema compare={data} />
      <BreadcrumbSchema items={breadcrumbItems} />
    </div>
  );
}
