import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import ReferralPass from './ReferralPass';
import ReferralSteps from './ReferralSteps';
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFER_EARN_HREF, formatMoney } from './referralUtils';

export default function ReferEarnBanner({ headingAs: Heading = 'h2', showPageLink = true }) {
    return (
        <div className="relative overflow-hidden">
            <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 -z-10 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[110px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-orange-500/15 blur-[110px]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_15%,transparent_75%)]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px" />

            <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_26rem]">
                <div>
                    <Heading className="text-[1.75rem] font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-5xl">
                        <span className="mb-4 block text-[10px] tracking-[0.4em] text-orange-500 md:text-xs">Refer &amp; Earn</span>
                        <span className="block">Ride Together.</span>
                        <span className="block text-orange-500">Earn Together.</span>
                    </Heading>

                    <p className="mt-4 max-w-xl text-sm text-zinc-300 md:text-base">
                        Share your personal code with riding buddies. They get up to {REFERRAL_MAX_FRIEND_DISCOUNT}% off premium tyres, and you earn up to {formatMoney(REFERRAL_MAX_EARNING)} in wallet rewards.
                    </p>

                    {showPageLink && (
                        <Link
                            href={REFER_EARN_HREF}
                            className="group mt-6 inline-flex items-center gap-2 rounded-lg text-sm font-bold uppercase tracking-wider text-orange-400 transition-colors hover:text-orange-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-4 focus-visible:ring-offset-zinc-950"
                        >
                            View rewards &amp; FAQs
                            <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    )}
                </div>

                <ReferralPass className="w-full max-w-md lg:max-w-none" />

                <ReferralSteps className="lg:col-span-2" />
            </div>
        </div>
    );
}
