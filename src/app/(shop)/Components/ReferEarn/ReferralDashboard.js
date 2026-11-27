'use client';

import { useId, useState } from 'react';
import { FiArrowDownLeft, FiArrowUpRight } from 'react-icons/fi';
import { GiCarWheel } from 'react-icons/gi';
import { IoPeopleOutline, IoReceiptOutline, IoTimeOutline, IoTrendingUpOutline, IoWalletOutline } from 'react-icons/io5';
import useMyReferral from './useMyReferral';
import { PURCHASE_STATUS, WALLET_SOURCE_LABELS, formatDate, formatMoney } from './referralUtils';

const PAGE_SIZE = 6;

const STAT_TONES = {
    orange: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
    blue: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
    emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
};

const ROW = 'flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3 transition-colors hover:border-white/10 hover:bg-white/[0.05] sm:gap-4 sm:p-4';
const ROW_ICON = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg sm:h-11 sm:w-11';

function StatTile({ label, value, icon: Icon, tone }) {
    return (
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl transition-colors duration-300 hover:border-orange-500/30">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${STAT_TONES[tone]}`}>
                <Icon aria-hidden="true" />
            </span>
            <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-zinc-400">{label}</p>
            <p className="mt-1 truncate text-xl font-black tracking-tight text-white sm:text-2xl">{value}</p>
        </div>
    );
}

function EmptyState({ icon: Icon, title, text }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center min-h-[300px]">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10 text-2xl text-orange-400">
                <Icon aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-bold text-white">{title}</p>
            <p className="mt-1 max-w-sm text-xs text-zinc-400">{text}</p>
        </div>
    );
}

function ReferralOrderRow({ line }) {
    const status = PURCHASE_STATUS[line.status] || PURCHASE_STATUS.pending;
    const isVoid = line.status === 'cancelled' || line.status === 'reversed';
    const title = line.product?.hero?.title || line.product?.size || 'Motorcycle tyre';
    const size = line.product?.size && !title.includes(line.product.size) ? line.product.size : null;
    const friend = line.usedBy?.trim().split(/\s+/)[0];
    const meta = [size, friend && `By ${friend}`, `Qty ${line.quantity}`, formatDate(line.purchaseOn)].filter(Boolean).join(' · ');

    return (
        <li className={ROW}>
            <span aria-hidden="true" className={`${ROW_ICON} border-white/10 bg-white/5 text-zinc-300`}>
                <GiCarWheel />
            </span>
            <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold text-white">{title}</p>
                <p className="mt-0.5 text-xs text-zinc-400">{meta}</p>
            </div>
            <div className="shrink-0 text-right">
                <p className={`text-sm font-black ${isVoid ? 'text-zinc-500 line-through' : 'text-white'}`}>+{formatMoney(line.earn)}</p>
                <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${status.className}`}>
                    {status.label}
                </span>
            </div>
        </li>
    );
}

function WalletRow({ entry }) {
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
                <p className="truncate text-sm font-bold text-white">{WALLET_SOURCE_LABELS[entry.source] || 'Wallet update'}</p>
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

function DashboardSkeleton() {
    return (
        <div aria-hidden="true" className="mt-10 space-y-6">
            <div className="space-y-2">
                <div className="h-3 w-32 animate-pulse rounded bg-white/10" />
                <div className="h-8 w-72 max-w-full animate-pulse rounded-lg bg-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((item) => (
                    <div key={item} className="h-[8.25rem] animate-pulse rounded-2xl bg-white/[0.06]" />
                ))}
            </div>
            <div className="h-72 animate-pulse rounded-3xl bg-white/[0.04]" />
        </div>
    );
}

export default function ReferralDashboard() {
    const { status, referral } = useMyReferral();
    const [activeTab, setActiveTab] = useState('orders');
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const tabsId = useId();

    if (status === 'loading') return <DashboardSkeleton />;
    if (status !== 'ready') return null;

    const orders = referral.productHistory || [];
    const wallet = referral.walletMoneyHistory || [];
    const tabs = [
        { id: 'orders', label: 'Referrals', count: orders.length },
        { id: 'wallet', label: 'Wallet', count: wallet.length },
    ];
    const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.id === activeTab));
    const items = activeTab === 'orders' ? orders : wallet;
    const remaining = items.length - visibleCount;

    const stats = [
        { label: 'Wallet balance', value: formatMoney(referral.walletMoney), icon: IoWalletOutline, tone: 'orange' },
        { label: 'Pending rewards', value: formatMoney(referral.pendingEarning), icon: IoTimeOutline, tone: 'blue' },
        { label: 'Total earned', value: formatMoney(referral.totalEarned), icon: IoTrendingUpOutline, tone: 'emerald' },
        { label: 'Referred orders', value: String(referral.referredOrders ?? 0), icon: IoPeopleOutline, tone: 'orange' },
    ];

    const selectTab = (id) => {
        setActiveTab(id);
        setVisibleCount(PAGE_SIZE);
    };

    return (
        <section aria-labelledby={`${tabsId}-heading`} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
                {referral.totalRedeemed > 0 && (
                    <p className="text-xs text-zinc-400">
                        Redeemed so far <span className="ml-1 font-bold text-white">{formatMoney(referral.totalRedeemed)}</span>
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {stats.map((stat) => (
                    <StatTile key={stat.label} {...stat} />
                ))}
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-xl sm:p-4">
                <div role="tablist" aria-label="Referral activity" className="relative grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-black/20 p-1 sm:inline-grid">
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%_-_0.375rem)] rounded-xl border border-white/20 bg-white/15 shadow-[0_2px_10px_rgba(255,255,255,0.08)] transition-transform duration-300 ease-out motion-reduce:transition-none"
                        style={{ transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 0.25}rem))` }}
                    />
                    {tabs.map((tab) => {
                        const isActive = tab.id === activeTab;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                id={`${tabsId}-${tab.id}-tab`}
                                aria-selected={isActive}
                                aria-controls={`${tabsId}-panel`}
                                onClick={() => selectTab(tab.id)}
                                className={`relative flex items-center justify-center gap-2 rounded-xl border border-transparent px-3 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors duration-300 sm:px-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${isActive
                                    ? 'text-white'
                                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                                    }`}
                            >
                                {tab.label}
                                <span className={`rounded-md px-1.5 py-0.5 text-[9px] ${isActive ? 'bg-orange-500 text-white' : 'bg-white/5 text-zinc-500'}`}>
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${activeTab}-tab`} className="mt-3">
                    {items.length === 0 ? (
                        activeTab === 'orders' ? (
                            <EmptyState
                                icon={IoReceiptOutline}
                                title="No referral orders yet"
                                text="When a friend orders tyres with your code, the order and your reward show up here."
                            />
                        ) : (
                            <EmptyState
                                icon={IoWalletOutline}
                                title="No wallet activity yet"
                                text="Rewards land here once a referred order is delivered."
                            />
                        )
                    ) : (
                        <ul className="space-y-2">
                            {items.slice(0, visibleCount).map((item) =>
                                activeTab === 'orders'
                                    ? <ReferralOrderRow key={item._id} line={item} />
                                    : <WalletRow key={item._id} entry={item} />
                            )}
                        </ul>
                    )}

                    {remaining > 0 && (
                        <button
                            type="button"
                            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                            className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                        >
                            Show {Math.min(remaining, PAGE_SIZE)} more
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
