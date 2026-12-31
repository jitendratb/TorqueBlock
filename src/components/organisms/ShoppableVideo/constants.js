import { AVAILABILITY_LABELS } from '@/utils/availability';

export const CARD_STATUS = {
    in_stock: { label: AVAILABILITY_LABELS.in_stock, text: 'text-emerald-400', tone: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400' },
    Limited_stock: { label: AVAILABILITY_LABELS.Limited_stock, text: 'text-orange-400', tone: 'border-orange-500/25 bg-orange-500/10 text-orange-400' },
    preorder: { label: AVAILABILITY_LABELS.preorder, text: 'text-blue-400', tone: 'border-blue-500/25 bg-blue-500/10 text-blue-400' },
    backorder: { label: AVAILABILITY_LABELS.backorder, text: 'text-yellow-400', tone: 'border-yellow-500/25 bg-yellow-500/10 text-yellow-400' },
    out_of_stock: { label: AVAILABILITY_LABELS.out_of_stock, text: 'text-red-400', tone: 'border-red-500/25 bg-red-500/10 text-red-400' },
};
