import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { IoFlashOutline, IoGiftOutline, IoSparkles } from 'react-icons/io5'
import { FRIEND_TYRE_OFF, REFERRAL_STEPS, REFER_EARN_HREF } from '@/app/(shop)/Components/ReferEarn/referralUtils'

const TICKET_NOTCHES = '[mask-image:radial-gradient(circle_at_calc(100%_-_7rem)_0,transparent_7px,#000_7.5px),radial-gradient(circle_at_calc(100%_-_7rem)_100%,transparent_7px,#000_7.5px)] max-sm:[mask-image:radial-gradient(circle_at_calc(100%_-_6rem)_0,transparent_7px,#000_7.5px),radial-gradient(circle_at_calc(100%_-_6rem)_100%,transparent_7px,#000_7.5px)] [mask-composite:intersect]'

function HeroReferCard({ showSteps = false }) {
  return (
    <Link
      href={REFER_EARN_HREF}
      className='group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950'
    >
      <span className={`relative isolate flex overflow-hidden rounded-2xl bg-zinc-950/55 backdrop-blur-xl ${TICKET_NOTCHES}`}>
        <span aria-hidden="true" className='pointer-events-none absolute -left-16 -top-24 -z-10 h-48 w-72 rounded-full bg-orange-500/25 blur-3xl' />

        <span className={`relative min-w-0 flex-1 px-4 py-3 max-sm:px-3 max-sm:py-2.5 ${showSteps ? 'lg:flex-none' : ''}`}>
          <span className='flex items-center gap-2 text-[10px] font-bold uppercase leading-none tracking-[0.25em] text-orange-400'>
            <IoSparkles aria-hidden="true" className='text-xs text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.9)]' />
            Refer &amp; Earn
          </span>

          <span className='mt-2 flex flex-col items-start gap-2 md:max-lg:flex-row md:max-lg:items-end md:max-lg:gap-8'>
            <span className='block'>
              <span className='block text-xs font-semibold text-white/75 max-sm:text-[11px]'>Guaranteed for you &amp; your friend</span>
              <span className='mt-1 flex items-baseline gap-1.5 whitespace-nowrap'>
                <span className='bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text font-display text-[2rem] font-bold leading-none tracking-tight text-transparent max-sm:text-[1.625rem]'>
                  {FRIEND_TYRE_OFF}
                </span>
                <span className='text-sm font-bold text-white max-sm:text-xs'>flat off<span className='text-orange-300'>*</span></span>
              </span>
            </span>

            <span className='flex items-start gap-1.5 rounded-lg border border-dashed border-orange-400/60 bg-orange-500/15 px-2 py-1.5 text-[10px] font-medium leading-tight text-white/80'>
              <IoFlashOutline aria-hidden="true" className='mt-px shrink-0 text-xs text-orange-300' />
              <span>Cash credited <span className='font-bold text-orange-300'>instantly</span> on every delivered referral</span>
            </span>
          </span>

          <span className='mt-1.5 block text-[9px] font-medium leading-none text-white/40'>T&amp;C apply</span>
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

        <span className='relative flex w-28 shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden bg-gradient-to-br from-orange-500 to-orange-600 text-white transition-colors duration-300 group-hover:from-orange-400 group-hover:to-orange-500 max-sm:w-24 max-sm:gap-1'>
          <span aria-hidden="true" className='pointer-events-none absolute inset-0'>
            <span className='animate-pass-sheen block h-full w-full bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.3)_50%,transparent_65%)]' />
          </span>
          <span aria-hidden="true" className='pointer-events-none absolute inset-y-2.5 left-0 w-px [background:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.65)_0_4px,transparent_4px_8px)]' />
          <IoGiftOutline aria-hidden="true" className='relative text-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 max-sm:text-xl' />
          <span className='relative inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.15em] max-sm:tracking-[0.1em]'>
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
