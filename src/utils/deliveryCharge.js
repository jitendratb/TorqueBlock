import { getCouponConditionError, hasOfferItem, isTubeCartItem } from '@/stores/checkoutStore';

export const TUBE_ONLY_DELIVERY_CHARGE = 78;
export const TYRE_DELIVERY_CHARGE = 248;

export const getFreeDeliveryLabel = (cart, coupon) => {
    if (!coupon || hasOfferItem(cart) || getCouponConditionError(cart, coupon)) return '';
    if (coupon.discountType === 'referral') return 'Free with referral';
    return coupon.isAffiliated || coupon.affiliate ? 'Free with coupon' : '';
};

export const getCartDeliveryCharge = (cart, coupon) => {
    if (!cart?.length || getFreeDeliveryLabel(cart, coupon)) return 0;
    return cart.every(isTubeCartItem) ? TUBE_ONLY_DELIVERY_CHARGE : TYRE_DELIVERY_CHARGE;
};
