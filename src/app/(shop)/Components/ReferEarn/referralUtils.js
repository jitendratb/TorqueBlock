import { FiShare2 } from 'react-icons/fi';
import { IoTicketOutline, IoWalletOutline } from 'react-icons/io5';
import { siteConfig } from '@/config/site';

export const REFERRAL_FRIEND_REWARD = { perTyre: 250, maxPerOrder: 250 };

export const REFERRAL_MAX_FRIEND_DISCOUNT = REFERRAL_FRIEND_REWARD.maxPerOrder;

export const REFERRAL_MAX_EARNING = 250;

export const REFERRAL_MIN_ORDER_VALUE = 5000;

export const REFERRAL_SMALL_ORDER_REWARD = 150;

export const REFERRAL_TUBE_REWARD = 80;

export const REFER_EARN_HREF = '/refer-and-earn';

export const INVITE_URL = siteConfig.url;

const moneyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

const wholeMoneyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
});

export const formatMoney = (value) => {
    const amount = Number(value) || 0;
    return (Number.isInteger(amount) ? wholeMoneyFormatter : moneyFormatter).format(amount);
};

export const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
};

export const FRIEND_TYRE_OFF = formatMoney(REFERRAL_FRIEND_REWARD.perTyre);

export const REFERRAL_TERMS = `Min. order ${formatMoney(REFERRAL_MIN_ORDER_VALUE)} for ${formatMoney(REFERRAL_MAX_EARNING)}. Below that, you and your friend get ${formatMoney(REFERRAL_SMALL_ORDER_REWARD)} each; tubes get ${formatMoney(REFERRAL_TUBE_REWARD)} each. T&C apply.`;

export const REFERRAL_STEPS = [
    {
        icon: FiShare2,
        title: 'Share your code',
        text: 'Send your personal code to riding buddies on WhatsApp or anywhere you chat.',
    },
    {
        icon: IoTicketOutline,
        title: 'They save at checkout',
        text: 'Friends enter your code in their cart and save on tyres and tubes.',
    },
    {
        icon: IoWalletOutline,
        title: 'You earn on delivery',
        text: 'Every order they place puts money in your wallet once it’s delivered.',
    },
];

export const REFERRAL_FAQS = [
    {
        question: 'How do I get my referral code?',
        answer: 'Log in to Torque Block with your mobile number. Your personal code is created for you and shown on your Rider Referral Pass on this page.',
    },
    {
        question: 'How do my friends use my code?',
        answer: 'They add tyres or tubes to their cart, open “Have an offer code?”, enter your code and tap Apply. The discount comes off their order straight away, and delivery is free.',
    },
    {
        question: 'How much do my friends save?',
        answer: `${formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} off orders of ${formatMoney(REFERRAL_MIN_ORDER_VALUE)} or more, ${formatMoney(REFERRAL_SMALL_ORDER_REWARD)} off smaller orders and ${formatMoney(REFERRAL_TUBE_REWARD)} off tubes.`,
    },
    {
        question: 'How much do I earn?',
        answer: `A guaranteed ${formatMoney(REFERRAL_MAX_EARNING)} when your friend's order is ${formatMoney(REFERRAL_MIN_ORDER_VALUE)} or more, ${formatMoney(REFERRAL_SMALL_ORDER_REWARD)} on smaller orders and ${formatMoney(REFERRAL_TUBE_REWARD)} on tubes, added to your wallet when the order is delivered.`,
    },
    {
        question: 'How do I withdraw my wallet money?',
        answer: 'Use instant withdrawal on this page to send your wallet balance to your UPI ID.',
    },
    {
        question: 'When do I get my reward?',
        answer: "Your reward shows as pending once your friend's order is confirmed. It moves to your wallet when the order is delivered.",
    },
    {
        question: 'What happens if an order is cancelled or returned?',
        answer: 'Pending rewards for cancelled orders are dropped. If an order is returned or refunded after the reward was credited, the reward is taken back from your wallet.',
    },
    {
        question: 'Can I use my own referral code?',
        answer: 'No. Your code only works on orders placed by other riders.',
    },
];

export const ROW = 'flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.05]';

export const ROW_ICON = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm';

export const PURCHASE_STATUS = {
    pending: { label: 'Pending', className: 'border-blue-500/30 bg-blue-500/10 text-blue-300' },
    credited: { label: 'Credited', className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
    cancelled: { label: 'Cancelled', className: 'border-white/10 bg-white/5 text-zinc-400' },
    reversed: { label: 'Reversed', className: 'border-rose-500/30 bg-rose-500/10 text-rose-300' },
};

export const WALLET_SOURCE_LABELS = {
    referral_reward: 'Referral reward',
    reward_reversal: 'Reward reversed',
    order_payment: 'Used on an order',
    order_refund: 'Refund to wallet',
    admin_adjustment: 'Adjusted by Torque Block',
    withdrawal: 'Withdrawal to UPI',
    withdrawal_refund: 'Withdrawal returned',
};

export const WITHDRAWAL_LABELS = {
    pending: 'Withdrawal in progress',
    paid: 'Withdrawn to UPI',
    rejected: 'Withdrawal declined',
};

export const UPI_ID_PATTERN = /^[a-z0-9._-]{2,50}@[a-z][a-z0-9]{1,48}$/;

export const walletEntryLabel = (entry) =>
    (entry.source === 'withdrawal' && WITHDRAWAL_LABELS[entry.withdrawalStatus]) || WALLET_SOURCE_LABELS[entry.source] || 'Wallet update';

export const findEntryWithdrawal = (entry, withdrawals) => {
    if (entry.source !== 'withdrawal' || !entry.withdrawalId) return null;
    return withdrawals?.find((request) => String(request._id) === String(entry.withdrawalId)) || null;
};

export const findPendingWithdrawal = (referral) =>
    referral?.withdrawals?.find((request) => request.status === 'pending') || null;

export const isReferralActive = (referral) =>
    referral?.status === 'active' && referral?.codeStatus === 'active';

export const buildInviteMessage = (referral) =>
    `Use my Torque Block referral code ${referral?.code} at checkout to get ${formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} off orders of ${formatMoney(REFERRAL_MIN_ORDER_VALUE)} or more (${formatMoney(REFERRAL_SMALL_ORDER_REWARD)} off smaller orders, ${formatMoney(REFERRAL_TUBE_REWARD)} off tubes).`;
