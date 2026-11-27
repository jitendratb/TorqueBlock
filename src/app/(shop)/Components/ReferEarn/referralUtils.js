import { FiShare2 } from 'react-icons/fi';
import { IoTicketOutline, IoWalletOutline } from 'react-icons/io5';
import { siteConfig } from '@/config/site';

export const REFERRAL_REWARD_PERCENT = 1;

export const REFERRAL_MAX_FRIEND_DISCOUNT = 10;

export const REFERRAL_MAX_EARNING = 100000;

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

export const formatDiscount = (value, category) => {
    if (value === null || value === undefined) return null;
    return category === 'flat' ? formatMoney(value) : `${value}%`;
};

export const REFERRAL_STEPS = [
    {
        icon: FiShare2,
        title: 'Share your code',
        text: 'Send your personal code to riding buddies on WhatsApp or anywhere you chat.',
    },
    {
        icon: IoTicketOutline,
        title: 'They save at checkout',
        text: 'Friends enter it under “Have an offer code?” in their cart and save on their tyres.',
    },
    {
        icon: IoWalletOutline,
        title: 'You earn on delivery',
        text: `Earn up to ${formatMoney(REFERRAL_MAX_EARNING)} in your wallet as their orders get delivered.`,
    },
];

export const REFERRAL_FAQS = [
    {
        question: 'How do I get my referral code?',
        answer: 'Log in to Torque Block with your mobile number. Your personal code is created for you and shown on your Rider Referral Pass on this page.',
    },
    {
        question: 'How do my friends use my code?',
        answer: 'They add tyres to their cart, open “Have an offer code?”, enter your code and tap Apply. The discount comes off their order straight away.',
    },
    {
        question: 'How much do I earn?',
        answer: `You earn ${REFERRAL_REWARD_PERCENT}% of the price of every tyre your friends buy with your code, after their discount.`,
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
};

export const isReferralActive = (referral) =>
    referral?.status === 'active' && referral?.codeStatus === 'active';

export const buildInviteMessage = (referral) => {
    const discount = formatDiscount(referral?.discountValue, referral?.discountCategory);
    const offer = discount ? ` and get ${discount} off premium motorcycle tyres` : '';
    return `Use my Torque Block referral code ${referral?.code} at checkout${offer}.`;
};
