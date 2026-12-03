import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { IoGiftOutline, IoSparkles } from 'react-icons/io5'
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFER_EARN_HREF, formatMoney } from '@/app/(shop)/Components/ReferEarn/referralUtils'

const TICKET_NOTCHES = '[mask-image:radial-gradient(circle_at_calc(100%_-_7rem)_0,transparent_7px,#000_7.5px),radial-gradient(circle_at_calc(100%_-_7rem)_100%,transparent_7px,#000_7.5px)] [mask-composite:intersect]'

function HeroReferCard() {
  return (
    <Link
      href={REFER_EARN_HREF}
      className='group block rounded-2xl shadow-2xl shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950'
    >
      <span className={`relative isolate flex overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl backdrop-saturate-0 ${TICKET_NOTCHES}`}>
        <span className='relative min-w-0 flex-1 px-4 py-3.5'>
          <span className='flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-orange-400'>
            <IoSparkles aria-hidden="true" className='text-xs text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.9)]' />
            Refer &amp; Earn
          </span>
          <span className='mt-1.5 flex items-baseline gap-2'>
            <span className='text-[11px] font-semibold uppercase tracking-wide text-white/60'>Earn up to</span>
            <span className='text-2xl font-black leading-none tracking-tight text-white'>{formatMoney(REFERRAL_MAX_EARNING)}</span>
          </span>
          <span className='mt-1.5 block text-[11px] font-medium text-white/70'>
            Friends save up to <span className='font-bold text-orange-300'>{REFERRAL_MAX_FRIEND_DISCOUNT}%</span> on tyres
          </span>
        </span>

        <span className='relative flex w-28 shrink-0 flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-orange-500 to-orange-600 text-white transition-colors duration-300 group-hover:from-orange-400 group-hover:to-orange-500'>
          <span aria-hidden="true" className='pointer-events-none absolute inset-y-2.5 left-0 w-px [background:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.65)_0_4px,transparent_4px_8px)]' />
          <IoGiftOutline aria-hidden="true" className='text-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110' />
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
