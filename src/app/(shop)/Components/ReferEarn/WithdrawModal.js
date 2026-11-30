'use client';

import { useId, useState } from 'react';
import { CgSpinner } from 'react-icons/cg';
import { FiCheckCircle, FiClock, FiLock } from 'react-icons/fi';
import Model from '@/components/organisms/CustomModel';
import { Input } from '@/components/atoms/input';
import { useToast } from '@/context/ToastContext';
import useReferralStore from '@/stores/referralStore';
import { UPI_ID_PATTERN, findPendingWithdrawal, formatDate, formatMoney } from './referralUtils';

const PRIMARY_BUTTON = 'flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_15px_rgba(249,115,22,0.3)] transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50';
const SECONDARY_BUTTON = 'cursor-pointer rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50';

const cleanAmount = (value) => {
    const [whole, ...decimals] = value.replace(/[^\d.]/g, '').split('.');
    return decimals.length ? `${whole}.${decimals.join('').slice(0, 2)}` : whole;
};

function StatusPanel({ icon: Icon, tone, title, action = 'Close', onClose, children }) {
    return (
        <div role="status" className="flex flex-col items-center px-2 py-6 text-center">
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl ${tone}`}>
                <Icon aria-hidden="true" />
            </span>
            <p className="mt-4 text-lg font-black text-white">{title}</p>
            <div className="mt-2 w-full max-w-xs space-y-3 text-sm leading-relaxed text-zinc-300">{children}</div>
            <button type="button" onClick={onClose} className={`${PRIMARY_BUTTON} mt-6 px-8`}>
                {action}
            </button>
        </div>
    );
}

export default function WithdrawModal({ isOpen, onClose, referral }) {
    const toast = useToast();
    const fieldId = useId();
    const requestWithdrawal = useReferralStore((state) => state.requestWithdrawal);

    const balance = Number(referral.walletMoney) || 0;
    const minAmount = referral.minWithdrawal;
    const pending = findPendingWithdrawal(referral);
    const lastDeclined = referral.withdrawals?.[0]?.status === 'rejected' ? referral.withdrawals[0] : null;

    const [form, setForm] = useState({ amount: balance >= minAmount ? String(balance) : '', upiId: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [placed, setPlaced] = useState(null);

    const updateField = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleClose = () => {
        if (!isSubmitting) onClose();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const amount = Number(form.amount);
        const upiId = form.upiId.trim().toLowerCase();
        const nextErrors = {};
        if (!form.amount || !Number.isFinite(amount) || amount <= 0) nextErrors.amount = 'Enter an amount';
        else if (amount < minAmount) nextErrors.amount = `Minimum withdrawal is ${formatMoney(minAmount)}`;
        else if (amount > balance) nextErrors.amount = `You can withdraw up to ${formatMoney(balance)}`;
        if (!UPI_ID_PATTERN.test(upiId)) nextErrors.upiId = 'Enter a valid UPI ID, like name@okaxis';

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        const res = await requestWithdrawal({ amount, upiId });
        setIsSubmitting(false);

        if (res?.success) {
            setPlaced(res.data?.withdrawal || { amount, upiId });
            return;
        }
        toast.error(res?.message || 'Could not request the withdrawal. Please try again.');
    };

    let content;
    if (placed) {
        content = (
            <StatusPanel icon={FiCheckCircle} tone="border-emerald-500/30 bg-emerald-500/10 text-emerald-400" title="Withdrawal requested" action="Done" onClose={handleClose}>
                <p>
                    <span className="font-bold text-white">{formatMoney(placed.amount)}</span> will be sent to{' '}
                    <span className="break-all font-bold text-white">{placed.upiId}</span> once our team approves it.
                </p>
            </StatusPanel>
        );
    } else if (pending) {
        content = (
            <StatusPanel icon={FiClock} tone="border-amber-500/30 bg-amber-500/10 text-amber-400" title="Withdrawal in progress" onClose={handleClose}>
                <p>
                    Your request for <span className="font-bold text-white">{formatMoney(pending.amount)}</span> to{' '}
                    <span className="break-all font-bold text-white">{pending.upiId}</span>
                    {pending.requestedAt && ` from ${formatDate(pending.requestedAt)}`} is being processed.
                </p>
                <p className="text-xs text-zinc-400">You can request another withdrawal once this one is paid.</p>
            </StatusPanel>
        );
    } else if (referral.status !== 'active') {
        content = (
            <StatusPanel icon={FiLock} tone="border-white/10 bg-white/5 text-zinc-300" title="Withdrawals are paused" onClose={handleClose}>
                <p>Withdrawals aren&apos;t available on your referral account right now. Please contact our support team.</p>
            </StatusPanel>
        );
    } else if (balance < minAmount) {
        content = (
            <StatusPanel icon={FiLock} tone="border-orange-500/30 bg-orange-500/10 text-orange-400" title={`Unlocks at ${formatMoney(minAmount)}`} onClose={handleClose}>
                <p>
                    You have <span className="font-bold text-white">{formatMoney(balance)}</span> in your wallet. Earn{' '}
                    <span className="font-bold text-white">{formatMoney(Math.round((minAmount - balance) * 100) / 100)}</span> more from referrals to withdraw.
                </p>
                <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400" style={{ width: `${Math.min(100, (balance / minAmount) * 100)}%` }} />
                </div>
            </StatusPanel>
        );
    } else {
        content = (
            <form onSubmit={handleSubmit} noValidate className="space-y-4 py-1">
                <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 via-orange-500/5 to-transparent p-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Available to withdraw</p>
                    <p className="mt-1 text-2xl font-black tracking-tight text-white">{formatMoney(balance)}</p>
                </div>

                {lastDeclined && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-rose-200">
                        Your last request for {formatMoney(lastDeclined.amount)} was declined
                        {lastDeclined.remarks ? ` (${lastDeclined.remarks})` : ''}. The money is back in your wallet.
                    </p>
                )}

                <Input
                    id={`${fieldId}-amount`}
                    name="amount"
                    label="Amount"
                    variant="glass"
                    inputMode="decimal"
                    autoComplete="off"
                    value={form.amount}
                    onChange={(event) => updateField('amount', cleanAmount(event.target.value))}
                    leftIcon={<span className="text-sm font-bold text-zinc-300">₹</span>}
                    rightIcon={
                        <button
                            type="button"
                            onClick={() => updateField('amount', String(balance))}
                            disabled={isSubmitting}
                            className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-orange-300 transition-colors hover:bg-orange-500 hover:text-white disabled:opacity-50"
                        >
                            Max
                        </button>
                    }
                    helperText={`Min ${formatMoney(minAmount)} · Max ${formatMoney(balance)}`}
                    error={errors.amount}
                    disabled={isSubmitting}
                />

                <Input
                    id={`${fieldId}-upi`}
                    name="upiId"
                    label="UPI ID"
                    variant="glass"
                    placeholder="name@okaxis"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={form.upiId}
                    onChange={(event) => updateField('upiId', event.target.value.replace(/\s/g, ''))}
                    helperText="We send the money to this UPI ID, so check it carefully."
                    error={errors.upiId}
                    disabled={isSubmitting}
                />

                <div className="flex justify-end gap-3 pt-1">
                    <button type="button" onClick={handleClose} disabled={isSubmitting} className={SECONDARY_BUTTON}>
                        Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className={`${PRIMARY_BUTTON} px-5`}>
                        {isSubmitting ? (
                            <>
                                <CgSpinner aria-hidden="true" className="animate-spin text-sm" />
                                Requesting...
                            </>
                        ) : (
                            'Request withdrawal'
                        )}
                    </button>
                </div>
            </form>
        );
    }

    return (
        <Model
            isOpen={isOpen}
            onClose={handleClose}
            title="Withdraw to UPI"
            subtitle="Cash out your referral earnings"
            size="sm"
            themeGlow="orange"
            closeOnBackdropClick={!isSubmitting}
            showCloseButton={!isSubmitting}
        >
            {content}
        </Model>
    );
}
