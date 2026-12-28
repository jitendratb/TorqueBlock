import { getCartTotals, getCouponConditionError, getCouponDiscount } from '@/stores/checkoutStore';

export const canEstimate = (coupon) => !coupon.selectedItemsOnly && Number(coupon.discountValue) > 0;

export const formatCouponOff = (coupon, formatPrice) => (
    coupon.discountCategory === 'percentage' ? `${coupon.discountValue}%` : formatPrice(coupon.discountValue)
);

export const getEligibleCoupons = (cart, coupons) =>
    (coupons || []).filter((coupon) => !getCouponConditionError(cart, coupon));

export const getCouponShortfall = (cart, coupon) => {
    const { subtotal, quantity } = getCartTotals(cart);
    return {
        amount: Math.max(0, Math.ceil((Number(coupon.minOrderValue) || 0) - subtotal)),
        items: Math.max(0, (Number(coupon.minQuantity) || 0) - quantity),
    };
};

export const getCouponUpsell = (cart, coupon, formatPrice) => {
    const { amount, items } = getCouponShortfall(cart, coupon);
    const needs = [
        amount > 0 && `${formatPrice(amount)} more`,
        items > 0 && `${items} more item${items === 1 ? '' : 's'}`,
    ].filter(Boolean);
    if (!needs.length) return '';
    return `Add ${needs.join(' and ')} to get ${formatCouponOff(coupon, formatPrice)} off`;
};

export const toPairCartLine = (product, size, target, quantity) => {
    const entry = { _id: size._id, size: size.size, price: size.price, discount: size.discount || 0, position: size.position };
    return {
        id: `${product?._id}-${size._id}`,
        product,
        quantity,
        price: size.price,
        selectedFront: target === 'Front' ? entry : null,
        selectedRear: target === 'Rear' ? entry : null,
        selectedGeneric: null,
    };
};

export const getBestCouponSaving = (cart, coupons) => {
    let best = null;
    for (const coupon of coupons || []) {
        if (!canEstimate(coupon)) continue;
        const amount = getCouponDiscount(cart, coupon);
        if (amount > 0 && (!best || amount > best.amount)) best = { coupon, amount };
    }
    return best;
};

export const getBestUnlock = (cart, nextCart, coupons) => {
    let best = null;
    for (const coupon of coupons || []) {
        if (!canEstimate(coupon) || !getCouponConditionError(cart, coupon)) continue;
        const amount = getCouponDiscount(nextCart, coupon);
        if (amount > 0 && (!best || amount > best.amount)) best = { coupon, amount };
    }
    return best;
};
