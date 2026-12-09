import { REFERRAL_STEPS } from './referralUtils';

export default function ReferralSteps({ className = '' }) {
    return (
        <ol className={`grid gap-3 sm:grid-cols-3 ${className}`}>
            {REFERRAL_STEPS.map(({ icon: Icon, title, text }, index) => (
                <li
                    key={title}
                    className="group relative flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-sm transition-colors duration-300 hover:border-orange-500/30 hover:bg-white/[0.06] sm:after:absolute sm:after:top-[1.875rem] sm:after:-right-3 sm:after:w-3 sm:after:border-t sm:after:border-dashed sm:after:border-orange-500/50 sm:last:after:hidden"
                >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-base text-orange-400 shadow-[0_0_16px_rgba(249,115,22,0.15)] transition-transform duration-300 group-hover:scale-110">
                        <Icon aria-hidden="true" />
                    </span>
                    <div className="min-w-0 sm:pr-6">
                        <p className="text-[13px] font-bold leading-5 text-white">{title}</p>
                        <p className="mt-0.5 text-[11px] leading-4 text-zinc-400">{text}</p>
                    </div>
                    <span aria-hidden="true" className="absolute right-3 top-2.5 hidden font-display text-base font-bold leading-none text-white/10 sm:block">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                </li>
            ))}
        </ol>
    );
}
