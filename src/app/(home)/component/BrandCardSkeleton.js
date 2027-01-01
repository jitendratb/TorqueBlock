import React from 'react';
import SectionHeadingSkeleton from '@/components/atoms/SectionHeadingSkeleton';

/** Mirrors PerformanceBrandCard: banner image, logo, headline, chips, CTA. */
function BrandCardSkeleton({ className = 'w-full' }) {
  return (
    <div
      className={`relative mt-1 h-[440px] overflow-hidden rounded-[28px] bg-[#0a0c10] ring-1 ring-white/10 lg:h-[480px] [.light-mode_&]:ring-black/10 ${className}`}
    >
      <div aria-hidden='true' className='absolute inset-0 bg-zinc-900/70' />

      {/* Logo + heritage */}
      <div className='absolute inset-x-0 top-0 flex flex-col items-start gap-3 p-5 sm:p-6'>
        <div className='h-8 w-32 rounded-md bg-zinc-800 sm:h-9 sm:w-36' />
        <div className='h-7 w-44 rounded-full bg-black/35 ring-1 ring-inset ring-white/15' />
      </div>

      {/* Glass panel */}
      <div className='absolute inset-x-3 bottom-3 rounded-[22px] bg-black/40 p-5 ring-1 ring-inset ring-white/10 sm:inset-x-4 sm:bottom-4'>
        <div className='space-y-2'>
          <div className='h-5 w-11/12 rounded-md bg-zinc-700/70' />
          <div className='h-5 w-2/3 rounded-md bg-zinc-700/70' />
        </div>
        <div className='mt-3 h-2.5 w-48 rounded-full bg-white/10' />
        <div className='mt-4 flex items-center justify-between border-t border-white/10 pt-4'>
          <div className='h-2.5 w-32 rounded-full bg-white/20' />
          <div className='h-9 w-9 rounded-full bg-white/25' />
        </div>
      </div>
    </div>
  );
}

export function BrandCardSkeletonGroup({ count = 3 }) {
  return (
    <div className='w-full mx-auto flex animate-pulse flex-col gap-6'>
      <SectionHeadingSkeleton eyebrowClassName='w-36' headingClassName='w-56 md:w-[22rem]' />

      <div className='mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {Array.from({ length: count }).map((_, i) => (
          <BrandCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export default BrandCardSkeleton;
