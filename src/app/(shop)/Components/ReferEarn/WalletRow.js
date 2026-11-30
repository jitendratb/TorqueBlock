import { FiArrowDownLeft, FiArrowUpRight } from 'react-icons/fi';
import { ROW, ROW_ICON, formatDate, formatMoney, walletEntryLabel } from './referralUtils';

export default function WalletRow({ entry }) {
    const isCredit = entry.transactionType === 'credit';
    const Icon = isCredit ? FiArrowDownLeft : FiArrowUpRight;

    return (
        <li className={ROW}>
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
        </li>
    );
}
