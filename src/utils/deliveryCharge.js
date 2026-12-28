import { getCouponConditionError, hasOfferItem, isTubeCartItem } from '@/stores/checkoutStore';
import { FREE_DELIVERY_FOR_ALL, TUBE_ONLY_DELIVERY_CHARGE, TYRE_DELIVERY_CHARGE } from '@/config/fees';

export const getFreeDeliveryLabel = (cart, coupon) => {
    if (FREE_DELIVERY_FOR_ALL || !coupon || hasOfferItem(cart) || getCouponConditionError(cart, coupon)) return '';
    if (coupon.discountType === 'referral') return 'Free with referral';
    return coupon.isAffiliated || coupon.affiliate ? 'Free with coupon' : '';
};

export const getBaseDeliveryCharge = (cart) => {
    if (!cart?.length) return 0;
    return cart.every(isTubeCartItem) ? TUBE_ONLY_DELIVERY_CHARGE : TYRE_DELIVERY_CHARGE;
};

export const getWaivedDeliveryCharge = (cart, coupon) => (getFreeDeliveryLabel(cart, coupon) ? getBaseDeliveryCharge(cart) : 0);

export const getCartDeliveryCharge = (cart, coupon) => (FREE_DELIVERY_FOR_ALL || getFreeDeliveryLabel(cart, coupon) ? 0 : getBaseDeliveryCharge(cart));
