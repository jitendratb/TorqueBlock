import { getCouponConditionError, hasOfferItem, isTubeCartItem } from '@/stores/checkoutStore';
import { TUBE_ONLY_DELIVERY_CHARGE, TYRE_DELIVERY_CHARGE } from '@/config/fees';

export const getFreeDeliveryLabel = (cart, coupon) => {
    if (!coupon || hasOfferItem(cart) || getCouponConditionError(cart, coupon)) return '';
    if (coupon.discountType === 'referral') return 'Free with referral';
    return coupon.isAffiliated || coupon.affiliate ? 'Free with coupon' : '';
};

export const getBaseDeliveryCharge = (cart) => {
    if (!cart?.length) return 0;
    return cart.every(isTubeCartItem) ? TUBE_ONLY_DELIVERY_CHARGE : TYRE_DELIVERY_CHARGE;
};

export const getWaivedDeliveryCharge = (cart, coupon) => (getFreeDeliveryLabel(cart, coupon) ? getBaseDeliveryCharge(cart) : 0);

export const getCartDeliveryCharge = (cart, coupon) => (getFreeDeliveryLabel(cart, coupon) ? 0 : getBaseDeliveryCharge(cart));
