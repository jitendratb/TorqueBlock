import { REFERRAL_STEPS } from './referralUtils';

export default function ReferralSteps({ className = '' }) {
    return (
        <ol className={`grid gap-3 sm:grid-cols-3 ${className}`}>
            {REFERRAL_STEPS.map(({ icon: Icon, title, text }, index) => (
                <li
                    key={title}
                    className="group relative flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors duration-300 hover:border-orange-500/30 hover:bg-white/[0.06] sm:flex-col sm:gap-0 sm:after:absolute sm:after:top-[2.375rem] sm:after:-right-3 sm:after:w-3 sm:after:border-t sm:after:border-dashed sm:after:border-orange-500/50 sm:last:after:hidden"
                >
                    <div className="flex items-start justify-between sm:mb-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-xl text-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.15)] transition-transform duration-300 group-hover:scale-110">
                            <Icon aria-hidden="true" />
                        </span>
                        <span aria-hidden="true" className="hidden font-display text-3xl font-bold leading-none text-white/10 sm:block">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white">{title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">{text}</p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
