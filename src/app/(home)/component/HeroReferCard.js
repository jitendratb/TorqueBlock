import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { IoGiftOutline, IoSparkles } from 'react-icons/io5'
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFERRAL_STEPS, REFER_EARN_HREF, formatMoney } from '@/app/(shop)/Components/ReferEarn/referralUtils'
import Frost from '@/components/atoms/Frost'

const TICKET_NOTCHES = '[mask-image:radial-gradient(circle_at_calc(100%_-_7rem)_0,transparent_7px,#000_7.5px),radial-gradient(circle_at_calc(100%_-_7rem)_100%,transparent_7px,#000_7.5px)] [mask-composite:intersect]'

function HeroReferCard({ showSteps = false }) {
  return (
    <Link
      href={REFER_EARN_HREF}
      className='group block rounded-2xl'
    >
      <span className={`relative isolate flex overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl backdrop-blur-xl ${TICKET_NOTCHES}`}>
        <Frost />
        <span className={`relative min-w-0 flex-1 px-4 py-3.5 max-sm:py-2.5 ${showSteps ? 'lg:flex-none' : ''}`}>
          <span className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-orange-400 max-sm:leading-none'>
            <IoSparkles aria-hidden="true" className='text-xs text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.9)]' />
            Refer &amp; Earn
          </span>
          <span className='mt-1.5 flex flex-wrap items-baseline gap-x-2 max-sm:mt-1'>
            <span className='whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-white/60'><span className='max-sm:hidden'>Earn </span>up to</span>
            <span className='text-2xl font-black leading-none tracking-tight text-white max-sm:text-xl'>{formatMoney(REFERRAL_MAX_EARNING)}</span>
          </span>
          <span className='mt-1.5 block text-[11px] font-medium text-white/70 max-sm:mt-1 max-sm:leading-tight'>
            Friends save up to <span className='font-bold text-orange-300'>{REFERRAL_MAX_FRIEND_DISCOUNT}%</span> + <span className='font-bold text-orange-300'>free delivery</span>
          </span>
        </span>

        {showSteps && (
          <span aria-hidden="true" className='my-4 hidden min-w-0 flex-1 items-center gap-3 border-l border-white/10 px-6 lg:flex'>
            {REFERRAL_STEPS.map(({ icon: Icon, title }, index) => {
              const isLast = index === REFERRAL_STEPS.length - 1
              return (
                <span key={title} className={`flex items-center gap-3 ${isLast ? 'shrink-0' : 'min-w-0 flex-1'}`}>
                  <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-base text-orange-400'>
                    <Icon />
                  </span>
                  <span className='shrink-0 leading-tight'>
                    <span className='block text-[9px] font-bold uppercase tracking-[0.2em] text-white/40'>Step {index + 1}</span>
                    <span className='mt-0.5 block whitespace-nowrap text-xs font-bold text-white'>{title}</span>
                  </span>
                  {!isLast && <span className='h-px min-w-4 flex-1 border-t border-dashed border-orange-500/40' />}
                </span>
              )
            })}
          </span>
        )}

        <span className='relative flex w-28 shrink-0 flex-col items-center justify-center gap-1.5 max-sm:gap-1 bg-gradient-to-br from-orange-500 to-orange-600 text-white transition-colors duration-300 group-hover:from-orange-400 group-hover:to-orange-500'>
          <span aria-hidden="true" className='pointer-events-none absolute inset-y-2.5 left-0 w-px [background:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.65)_0_4px,transparent_4px_8px)]' />
          <IoGiftOutline aria-hidden="true" className='text-2xl max-sm:text-xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110' />
          <span className='inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.15em]'>
            Refer now
            <FiArrowRight aria-hidden="true" className='transition-transform duration-300 group-hover:translate-x-0.5' />
          </span>
        </span>

        <span aria-hidden="true" className='pointer-events-none absolute inset-0 z-20 rounded-2xl ring-1 ring-inset ring-white/15' />
      </span>
    </Link>
  )
}

export default HeroReferCard
