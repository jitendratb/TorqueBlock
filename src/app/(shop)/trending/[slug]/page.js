import Breadcrumb from '@/components/atoms/BreadCrumb';
import TrendingDetailsClient from '@/app/(shop)/Components/Trending/TrendingDetailsClient';
import trendingService from '@/services/trending.service';
import TrendingDetailSchema from '@/components/seo/TrendingDetailSchema';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { buildMetadata, pickCanonical } from '@/lib/seo/metadata';
import { withBrand } from '@/utils/productName';

const getTrendingItem = cache(async (slug) => {
  try {
    const res = await trendingService.fetchBySlug(slug);
    return res?.data || null;
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await getTrendingItem(slug);
  if (!item) notFound();

  const product = item.productId || {};
  const brandName = product?.brand?.name || '';
  const productName = withBrand(brandName, product?.productName);
  const bikeBrand = item.bike?.bikeId?.brandId?.brandName || '';
  const bikeName = withBrand(bikeBrand, item.bike?.bikeModel || item.bike?.bikeId?.modelName);
  const sizes = (item.tyreSizeId || []).map((size) => String(size?.size || '').trim()).filter(Boolean);

  return buildMetadata({
    title: item.seo?.metaTitle || item.name,
    description: item.seo?.metaDescription || item.shortDescription || item.openGraph?.description,
    path: pickCanonical(item.seo?.canonicalUrl, `/trending/${item.slug || slug}`),
    keywords: [
      item.seo?.metaKeywords,
      item.seo?.focusKeyword,
      bikeName && `${bikeName} tyres`,
      bikeName && `best tyres for ${bikeName}`,
      productName && bikeName && `${productName} for ${bikeName}`,
      productName && `${productName} price in India`,
      sizes.map((size) => `${size} tyre`),
    ],
    images: [item.openGraph?.image, item.bannerImage, item.image],
    imageAlt: item.name,
    type: 'article',
    publishedTime: item.createdAt,
    modifiedTime: item.updatedAt,
    robots: item.seo?.robots,
  });
}

export default async function TrendingDetailsPage({ params }) {
  const { slug } = await params;
  const trendingItem = await getTrendingItem(slug);

  if (!trendingItem) notFound();

  return (
    <div className="flex flex-col gap-4">
      <TrendingDetailSchema item={trendingItem} />
      <Breadcrumb items={[{ label: "Trending", href: "/trending" }, { label: trendingItem.name }]} />
      <TrendingDetailsClient item={trendingItem} />
    </div>
  );
}
