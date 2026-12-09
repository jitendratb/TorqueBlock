import { FiArrowDownLeft, FiArrowUpRight, FiInfo } from 'react-icons/fi';
import { ROW, ROW_ICON, formatDate, formatMoney, walletEntryLabel } from './referralUtils';

export default function WalletRow({ entry, withdrawal }) {
    const isCredit = entry.transactionType === 'credit';
    const reason = withdrawal?.status === 'rejected' ? withdrawal.remarks : null;
    const utr = withdrawal?.status === 'paid' ? withdrawal.payoutReference : null;
    const Icon = isCredit ? FiArrowDownLeft : FiArrowUpRight;

    return (
        <li className={`${ROW} flex-wrap gap-y-1`}>
            <span
                aria-hidden="true"
                className={`${ROW_ICON} ${isCredit ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-rose-500/30 bg-rose-500/10 text-rose-400'}`}
            >
                <Icon />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{walletEntryLabel(entry)}</p>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {[formatDate(entry.createdAt), `Balance ${formatMoney(entry.balanceAfter)}`].filter(Boolean).join(' · ')}
                </p>
            </div>
            <p className={`shrink-0 text-sm font-black ${isCredit ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isCredit ? '+' : '−'}{formatMoney(entry.amount)}
            </p>
            {reason && (
                <p className="flex basis-full items-start gap-1 pl-11 text-[11px] leading-snug text-rose-300">
                    <FiInfo aria-hidden="true" className="mt-px shrink-0" />
                    <span className="min-w-0 break-words">
                        <span className="font-semibold">Reason: </span>
                        {reason}
                    </span>
                </p>
            )}
            {utr && (
                <p className="basis-full pl-11 text-[11px] leading-snug text-zinc-400">
                    UTR <span className="select-all break-all font-mono font-semibold tracking-wide text-emerald-300">{utr}</span>
                </p>
            )}
        </li>
    );
}
