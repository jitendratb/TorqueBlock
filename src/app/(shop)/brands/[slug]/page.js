import Breadcrumb from '@/components/atoms/BreadCrumb';
import brandServiceInstance from '@/services/brandService';
import React from 'react'
import BrandsDetailsClient from '../../Components/BrandsComponents/BrandsDetailsClient';
import { cache } from "react";
import { notFound } from "next/navigation";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import BrandSchema from "@/components/seo/BrandSchema";
import { buildMetadata } from "@/lib/seo/metadata";


const getBrandDetails = cache(async (slug) => {
  try {
    return await brandServiceInstance.getBrandBySlug(slug);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const brand = await getBrandDetails(slug);
  if (!brand) notFound();

  const name = brand?.name || slug;
  const categories = (brand?.categories || []).map((cat) => cat?.name).filter(Boolean);

  return buildMetadata({
    title: brand?.metaTitle || `${name} Motorcycle Tyres Price in India`,
    description: brand?.metaDescription
      || brand?.shortDescription
      || `Buy ${name} motorcycle tyres online in India. Compare sizes and prices, with delivery across India.`,
    path: `/brands/${brand?.identifier || slug}`,
    keywords: [
      brand?.metaKeywords,
      `${name} tyres`,
      `${name} motorcycle tyres`,
      `${name} bike tyres price`,
      `${name} tyres India`,
      (brand?.popularSeries || []).slice(0, 5).map((series) => `${name} ${series}`),
      categories.map((category) => `${name} ${category} tyres`),
    ],
    images: [brand?.brandBanner, brand?.featuredData?.featureImg, brand?.brandLogo],
    imageAlt: `${name} motorcycle tyres`,
  });
}

async function BrandDetailPage({ params }) {
  const { slug } = await params;
  const brand = await getBrandDetails(slug);

  if (!brand) {
    notFound();
  }

  const breadcrumbItems = [
    { label: 'Brands', href: '/brands' },
    { label: brand?.name, href: `/brands/${brand?.identifier || slug}`, isLast: true },
  ];

  return (
    <div className='pb-4 space-y-4'>
      <Breadcrumb items={breadcrumbItems} />
      <BrandsDetailsClient brand={brand} />
      <BrandSchema brand={brand} slug={brand?.identifier || slug} />
      <BreadcrumbSchema items={breadcrumbItems} />
    </div>
  )
}

export default BrandDetailPage;
