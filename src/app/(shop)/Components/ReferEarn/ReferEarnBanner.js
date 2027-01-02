import Link from 'next/link';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import { IoGiftOutline, IoTrophyOutline } from 'react-icons/io5';
import ClickableSection from './ClickableSection';
import ReferralPass from './ReferralPass';
import ReferralSteps from './ReferralSteps';
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFERRAL_TERMS, REFER_EARN_HREF, formatMoney } from './referralUtils';

const OFFERS = [
    { icon: IoGiftOutline, kicker: 'Friend gets', value: `${formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} off`, caption: 'on their order' },
    { icon: IoTrophyOutline, kicker: 'You get', value: formatMoney(REFERRAL_MAX_EARNING), caption: 'guaranteed in your wallet', accent: true },
];

const PERKS = ['Free to join', 'Credited on delivery', 'Instant withdrawal', 'Share in one tap'];

export default function ReferEarnBanner({ headingAs: Heading = 'h2', showPageLink = true }) {
    const banner = (
        <div className="relative overflow-hidden">
            <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 -z-10 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[110px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-orange-500/15 blur-[110px]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_15%,transparent_75%)]" />

            <div className="grid items-center gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
                <div>
                    <Heading className="text-[1.75rem] font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-5xl">
                        <span className="mb-4 block text-[10px] tracking-[0.4em] text-orange-500 md:text-xs">Refer &amp; Earn</span>
                        <span className="block">Ride Together.</span>
                        <span className="block bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text text-transparent">Earn Together.</span>
                    </Heading>

                    <p className="mt-4 max-w-xl text-sm text-zinc-300 md:text-base">
                        Share your personal code with riding buddies. They get <span className="font-semibold text-white">{formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)}</span> off their order, and you get a guaranteed <span className="font-semibold text-white">{formatMoney(REFERRAL_MAX_EARNING)}</span> in your wallet.
                    </p>

                    <ul className="mt-5 grid max-w-md grid-cols-2 gap-2">
                        {OFFERS.map(({ icon: Icon, kicker, value, caption, accent }) => (
                            <li
                                key={caption}
                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${accent
                                    ? 'border-orange-500/40 bg-gradient-to-b from-orange-500/15 to-orange-500/[0.03] shadow-[0_10px_28px_-16px_rgba(249,115,22,0.8)]'
                                    : 'border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02]'
                                    }`}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`hidden h-8 w-8 shrink-0 place-items-center rounded-lg border text-base sm:grid ${accent
                                        ? 'border-orange-500/40 bg-orange-500/15 text-orange-300'
                                        : 'border-white/10 bg-white/5 text-orange-400'
                                        }`}
                                >
                                    <Icon />
                                </span>
                                <span className="min-w-0">
                                    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">{kicker}</span>
                                        <span className={`font-display text-[15px] font-bold leading-none tracking-tight sm:text-lg ${accent ? 'text-orange-400' : 'text-white'}`}>
                                            {value}
                                        </span>
                                    </span>
                                    <span className="mt-1 block truncate text-[11px] leading-tight text-zinc-400">{caption}</span>
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="mt-2 max-w-md text-[11px] leading-snug text-zinc-500">{REFERRAL_TERMS}</p>

                    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                        {PERKS.map((perk) => (
                            <li key={perk} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                                <span aria-hidden="true" className="grid h-4 w-4 place-items-center rounded-full bg-orange-500/15 text-[10px] text-orange-400">
                                    <FiCheck />
                                </span>
                                {perk}
                            </li>
                        ))}
                    </ul>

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

                <div className="relative isolate w-full max-w-sm lg:max-w-none">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 -bottom-3 -z-10 h-28 rounded-full bg-orange-500/25 blur-2xl" />
                    <ReferralPass className="w-full" />
                </div>

                <ReferralSteps className="lg:col-span-2" />
            </div>
        </div>
    );

    return showPageLink ? <ClickableSection href={REFER_EARN_HREF}>{banner}</ClickableSection> : banner;
}
