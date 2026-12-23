import React, { Suspense } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { MdTwoWheeler } from 'react-icons/md'
import H1Tags from './component/H1Tags'
import HeroBadges from './component/HeroBadges'
import HeroReferCard from './component/HeroReferCard'
import HeroReferMiniCard from './component/HeroReferMiniCard'
import HeroTrustBar from './component/HeroTrustBar'
import BrandsSection from './component/BrandsSection'
import { BrandCardSkeletonGroup } from './component/BrandCardSkeleton'
import { PageShell } from '@/components/layout/page-shell'
import WebPageSchema from '@/components/seo/WebPageSchema'
import TrendingSection from './component/TrendingSection'
import TrendCardSkelton from '@/components/atoms/TrendCardSkelton'
import dynamic from 'next/dynamic'
import { FeatureCardSkeleton, CategorySkeleton, ValuePerformanceBrandsSkeleton, B2BEnterpriseSkeleton, ReviewsSectionSkeleton, FeaturedProductBannerSkeleton, ShoppableVideosSkeleton } from './component/HomeSkeletons'
import ShoppableVideosSection from './component/ShoppableVideosSection'
import AiSearchBar from './component/BigSearchBar'
import HeroSearchObserver from './component/HeroSearchObserver'
import HeroSearchChips from './component/HeroSearchChips'
import ProductFamilyFeatureCard from './component/ProductFamilyFeatureCard'
import HeroBanner from './component/HeroBanner'
import RidersNetworkBanner from './component/RidersNetworkBanner'
import ReferEarnBanner from '@/app/(shop)/Components/ReferEarn/ReferEarnBanner'


const FeatureCard = dynamic(() => import('./component/FeatureCard'))
const Category = dynamic(() => import('./component/Category'))
const ValuePerformanceBrands = dynamic(() => import('./component/ValuePerformanceBrands'))
const ReviewsSection = dynamic(() => import('./component/ReviewSection'))
const B2BEnterpriseSection = dynamic(() => import('./component/B2BEnterpriseSection'))
import FAQSchema from '@/components/seo/FAQSchema'
import LocalBusinessSchema from '@/components/seo/LocalBusinessSchema'
import TrustindexValue from './component/TrustindexValue'
import { RATING, REVIEWS } from './component/socialProof'
import { getFestiveSeason } from '@/config/festive'
import SantaSleigh from '@/components/atoms/SantaSleigh'

export const revalidate = 0;


const POPULAR_SEARCHES = [
  'Pirelli Rosso 3',
  'Duke 390',
  'Z900',
  'S 1000 RR',
  'Interceptor 650',
  'Hayabusa',
  'Michelin Road 6'
];



function page() {

  const liveRating = (
    <Suspense fallback={RATING}>
      <TrustindexValue field="rating" />
    </Suspense>
  )
  const liveReviews = (
    <Suspense fallback={REVIEWS}>
      <TrustindexValue field="reviews" />
    </Suspense>
  )

  const banners = [
    {
      id: 1,
      image: "https://cdn.torqueblock.com/torqueblock1-1.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock-1.webp",
      alt: "Premium Motorcycle Tyres India || Royal Enfield Continental GT 650 Tyres || Torque Block",
    },
    {
      id: 2,
      image: "https://cdn.torqueblock.com/GT-650-tyre-18ebf1ae-fdd0-47d0-ac66-c6d13131e4d8.webp",
      mobileImage: "https://cdn.torqueblock.com/street-triple1-5.webp",
      alt: "Premium Motorcycle Tyres India || Royal Enfield Continental GT 650 Tyres || Torque Block",
    },
    {
      id: 3,
      image: "https://cdn.torqueblock.com/brand-tyre-7b173d58-a7a2-4ba4-a0a0-96531ffc6f63.webp",
      mobileImage: "https://cdn.torqueblock.com/cbr-2.webp",
      alt: "Premium Motorcycle Tyres India || Royal Enfield Himalayan 450 Tyres || Torque Block",
    },
    {
      id: 5,
      image: "https://cdn.torqueblock.com/brand-tyre-c4dcba85-4aa9-48f2-8b77-d77623f336e1.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock14-4.webp",
      alt: "Premium Motorcycle Tyres India || KTM Duke 250 Tyres || Torque Block",
    },
    {
      id: 6,
      image: "https://cdn.torqueblock.com/brand-tyre-c4dcba85-4aa9-48f2-8b77-d77623f336e1.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock13-3.webp",
      alt: "Premium Motorcycle Tyres India || KTM Duke 390 Tyres || Torque Block",
    },
    {
      id: 7,
      image: "https://cdn.torqueblock.com/brand-tyre-53adac61-7de9-4113-8b10-90526ae6cba7.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock12-2.webp",
      alt: "Premium Motorcycle Tyres India || Royal Enfield Interceptor 650 Tyres || Torque Block",
    },
    {
      id: 8,
      image: "https://cdn.torqueblock.com/torqueblock1-1.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock-1.webp",
      alt: "Premium Motorcycle Tyres India || Royal Enfield Continental GT 650 Tyres || Torque Block",
    },
    {
      id: 9,
      image: "https://cdn.torqueblock.com/torqueblock4.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock11-1.webp",
      alt: "Premium Motorcycle Tyres India || Torque Block",
    },
    {
      id: 10,
      image: "https://cdn.torqueblock.com/torqueblock5.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock11-1.webp",
      alt: "Premium Motorcycle Tyres India || Torque Block",
    },
    {
      id: 11,
      image: "https://cdn.torqueblock.com/torqueblock6-1.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock9-8.webp",
      alt: "Premium Motorcycle Tyres India || Torque Block",
    },
    {
      id: 12,
      image: "https://cdn.torqueblock.com/torqueblock7-2.webp",
      mobileImage: "https://cdn.torqueblock.com/torqueblock8-7.webp",
      alt: "Premium Motorcycle Tyres India || Torque Block",
    },
  ];

  // revalidate = 0 renders every request, so this picks a new hero per visit.
  const banner = banners[Math.floor(Math.random() * banners.length)]

  return (
    <main className='overflow-hidden relative'>
      <WebPageSchema
        type="WebSite"
        title="Torque Block | Premium Motorcycle Tyres India"
        description="India's premium performance motorcycle tyre platform for superbikes, track riding, sport touring, and ADV motorcycles."
        url="/"
      />
      <LocalBusinessSchema />
      <FAQSchema
        faqs={[
          {
            question: "What is Torque Block?",
            answer: "Torque Block is India's premium performance motorcycle tyre platform, catering specifically to superbikes, track riding, sport touring, and ADV motorcycles."
          },
          {
            question: "Which tyre brands are available on Torque Block?",
            answer: "We offer top international premium motorcycle tyre brands including Pirelli, Michelin, Metzeler, Vredestein, Apollo, and CEAT."
          },
          {
            question: "Do you ship motorcycle tyres across India?",
            answer: "Yes, Torque Block provides fast and secure shipping for all premium motorcycle tyres across India."
          }
        ]}
      />
      <HeroBanner
        banner={banner}
        topContent={(
          <>
            <H1Tags rating={liveRating} reviews={liveReviews} festiveSeason={getFestiveSeason()} />
            <div className='mt-3 lg:hidden'>
              <HeroReferMiniCard />
            </div>
            <div className='hidden lg:flex h-full items-end justify-end self-stretch'>
              <div className='flex flex-col gap-3'>
                <HeroReferCard />
                <HeroBadges rating={liveRating} reviews={liveReviews} />
              </div>
            </div>
          </>
        )}
        bottomContent={(
          <>
            <div className='w-full max-w-xl lg:max-w-4xl mx-auto px-4 pointer-events-auto text-white'>
              <div className='relative z-[2] mb-3 flex items-center justify-between px-1'>
                <span className='inline-flex items-center gap-2 text-orange-400 text-[11px] font-bold uppercase tracking-[0.25em] [text-shadow:0_0_10px_rgba(249,115,22,0.9)]'>
                  <MdTwoWheeler aria-hidden="true" className='text-orange-500 text-sm drop-shadow-[0_0_10px_rgba(249,115,22,0.9)]' />
                  Find Your Tyres
                </span>
              </div>

              <div className='relative'>
                <HeroSearchObserver>
                  <AiSearchBar />
                </HeroSearchObserver>
                <SantaSleigh />
              </div>

              <HeroSearchChips popular={POPULAR_SEARCHES} />
            </div>

            <HeroTrustBar />

            <div aria-hidden="true" className='pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 hidden md:block'>
              <FiChevronDown className='hero-scroll-cue text-white/60 text-2xl' />
            </div>
          </>
        )}
      />
      <div className='dark-mode w-full bg-[#0B0F19]'>
        <PageShell>
          <div className='space-y-10 pb-10 mt-10'>
            <section aria-label="Motorcycle Tyre Brands">
              <Suspense fallback={<BrandCardSkeletonGroup count={3} />}>
                <BrandsSection />
              </Suspense>
            </section>

            <section aria-label="Shoppable Videos">
              <Suspense fallback={<ShoppableVideosSkeleton />}>
                <ShoppableVideosSection />
              </Suspense>
            </section>


            <section aria-label="Trending Motorcycle Tyres">
              <Suspense fallback={<TrendCardSkelton count={4} />} >
                <TrendingSection />
              </Suspense>
            </section>

            <section aria-label="Product Families">
              <Suspense fallback={<FeatureCardSkeleton count={4} />} >
                <ProductFamilyFeatureCard />
              </Suspense>
            </section>

            <section aria-label="Tyre Categories">
              <Suspense fallback={<CategorySkeleton />}>
                <Category />
              </Suspense>
            </section>

            <section aria-label="Value & Performance Brands">
              <Suspense fallback={<ValuePerformanceBrandsSkeleton count={4} />}>
                <ValuePerformanceBrands />
              </Suspense>
            </section>

            <section aria-label="Torque Block Riders Network">
              <RidersNetworkBanner />
            </section>

            <section aria-label="Refer & Earn">
              <ReferEarnBanner />
            </section>

            <section aria-label="Customer Reviews">
              <Suspense fallback={<ReviewsSectionSkeleton />}>
                <ReviewsSection />
              </Suspense>
            </section>



            {/* <section aria-label="B2B Enterprise Tyre Distribution">
              <Suspense fallback={<B2BEnterpriseSkeleton />}>
                <B2BEnterpriseSection />
              </Suspense>
            </section> */}

          </div>
        </PageShell>
      </div>
    </main>
  )
}

export default page