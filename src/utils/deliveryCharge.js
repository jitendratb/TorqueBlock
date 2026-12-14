import { getCouponConditionError, hasOfferItem, isTubeCartItem } from '@/stores/checkoutStore';

export const TUBE_ONLY_DELIVERY_CHARGE = 78;
export const TYRE_DELIVERY_CHARGE = 248;

export const isReferralDelivery = (cart, coupon) =>
    coupon?.discountType === 'referral' && !hasOfferItem(cart) && !getCouponConditionError(cart, coupon);

export const getCartDeliveryCharge = (cart, coupon) => {
    if (!cart?.length || isReferralDelivery(cart, coupon)) return 0;
    return cart.every(isTubeCartItem) ? TUBE_ONLY_DELIVERY_CHARGE : TYRE_DELIVERY_CHARGE;
};
