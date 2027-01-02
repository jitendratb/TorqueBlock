import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { IoFlashOutline, IoGiftOutline, IoSparkles } from 'react-icons/io5'
import { FRIEND_TYRE_OFF, REFER_EARN_HREF } from '@/app/(shop)/Components/ReferEarn/referralUtils'

const TICKET_NOTCHES = '[mask-image:radial-gradient(circle_at_calc(100%_-_3.5rem)_0,transparent_5px,#000_5.5px),radial-gradient(circle_at_calc(100%_-_3.5rem)_100%,transparent_5px,#000_5.5px)] [mask-composite:intersect]'

function HeroReferMiniCard() {
  return (
    <Link
      href={REFER_EARN_HREF}
      className='group block w-fit max-w-full rounded-xl shadow-lg shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950'
    >
      <span className={`relative isolate flex overflow-hidden rounded-xl bg-zinc-950/55 backdrop-blur-xl ${TICKET_NOTCHES}`}>
        <span aria-hidden="true" className='pointer-events-none absolute -left-10 -top-14 -z-10 h-32 w-48 rounded-full bg-orange-500/25 blur-2xl' />
        <span className='flex min-w-0 flex-col justify-center px-3 py-3'>
          <span className='flex items-center gap-1.5 text-[9px] font-bold uppercase leading-none tracking-[0.2em] text-orange-400'>
            <IoSparkles aria-hidden="true" className='text-[10px] text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.9)]' />
            Refer &amp; Earn
          </span>
          <span className='mt-1.5 block text-[10px] font-semibold leading-none text-white/75'>Guaranteed for you &amp; your friend</span>
          <span className='mt-1 flex items-baseline gap-1 whitespace-nowrap'>
            <span className='bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text font-display text-xl font-bold leading-none tracking-tight text-transparent'>{FRIEND_TYRE_OFF}</span>
            <span className='text-xs font-bold text-white'>flat off<span className='text-orange-300'>*</span></span>
          </span>
          <span className='mt-1.5 flex w-fit items-start gap-1 rounded-md border border-dashed border-orange-400/60 bg-orange-500/15 px-1.5 py-1 text-[10px] font-medium leading-tight text-white/80'>
            <IoFlashOutline aria-hidden="true" className='mt-px shrink-0 text-[11px] text-orange-300' />
            <span>Cash credited <span className='font-bold text-orange-300'>instantly</span> on delivery</span>
          </span>
          <span className='mt-1 block text-[8px] font-medium leading-none text-white/40'>*Min. order ₹5,000 &middot; T&amp;C apply</span>
        </span>

        <span className='relative flex w-14 shrink-0 items-center justify-center gap-1 bg-gradient-to-br from-orange-500 to-orange-600 text-white transition-colors duration-300 group-hover:from-orange-400 group-hover:to-orange-500'>
          <span aria-hidden="true" className='pointer-events-none absolute inset-y-1.5 left-0 w-px [background:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.65)_0_3px,transparent_3px_6px)]' />
          <IoGiftOutline aria-hidden="true" className='text-lg' />
          <FiArrowRight aria-hidden="true" className='text-xs transition-transform duration-300 group-hover:translate-x-0.5' />
        </span>

        <span aria-hidden="true" className='pointer-events-none absolute inset-0 z-20 rounded-xl ring-1 ring-inset ring-white/15' />
      </span>
    </Link>
  )
}

export default HeroReferMiniCard
