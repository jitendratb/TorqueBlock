import React from 'react'
import TrendingClient from '../Components/Trending/TrendingClient'
import trendingService from '@/services/trending.service'
import TrendingSchema from '@/components/seo/TrendingSchema'
import { buildMetadata } from '@/lib/seo/metadata'

export async function generateMetadata() {
  let ogImage;
  try {
    const res = await trendingService.fetchFirstTrending();
    ogImage = res?.data?.bannerImage || res?.data?.image;
  } catch (err) {
    console.error("Failed to fetch first trending item for metadata:", err?.message || err);
  }

  return buildMetadata({
    title: "Trending Motorcycle Tyres & Bike Fitments",
    description: "See the motorcycle tyres Indian riders are choosing right now, with recommended tyre and size picks for popular bikes from BMW, Triumph, KTM, Ducati and more.",
    path: "/trending",
    keywords: [
      "trending motorcycle tyres",
      "popular motorcycle tyres India",
      "best tyres for my bike",
      "best motorcycle tyres India",
      "best adventure tyres India",
      "best sport touring tyres India",
      "best superbike tyres India",
      "tyre upgrade for motorcycle",
      "motorcycle tyre recommendations",
    ],
    images: ogImage,
    imageAlt: "Trending motorcycle tyres at Torque Block",
  });
}

export default async function Trending({ searchParams }) {
  const page = parseInt((await searchParams)?.page, 10) || 1;
  const limit = 16;

  let trendingAll = null;
  let trendingFirst = null;
  let error = null;

  try {
    const [allRes, firstRes] = await Promise.allSettled([
      trendingService.fetchAllTrending({ limit, page, trendFirst: false }),
      trendingService.fetchFirstTrending()
    ]);

    if (allRes.status === 'fulfilled') {
      trendingAll = allRes.value?.data;
    } else {
      error = allRes.reason?.message || "Failed to fetch all trending items";
    }

    if (firstRes.status === 'fulfilled') {
      trendingFirst = firstRes.value?.data;
    } else {
      console.error("Failed to fetch first trending item:", firstRes.reason);
    }
  } catch (err) {
    error = err.message || "An unexpected error occurred";
  }

  return (
    <>
      <TrendingSchema trendAll={trendingAll} trendingFirst={trendingFirst} />
      <TrendingClient trendAll={trendingAll} trendingFirst={trendingFirst} loading={false} error={error} />
    </>
  )
}
