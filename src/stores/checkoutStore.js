import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import orderService from '@/services/orderService';
import { loadGokwik } from '@/utils/loadGokwik';
import useAuthStore from './authStore';
import useCartStore from './cartStore';
import useUiStore from './uiStore';

const getSize = (item) => item.selectedFront || item.selectedRear || item.selectedGeneric || {};

const isTubeItem = (item, size) => Boolean(
    item.selectedGeneric?.tubeId ||
    item.product?.tubeId ||
    size.tubeId ||
    item.selectedGeneric?.type?.toLowerCase() === 'tube' ||
    item.type?.toLowerCase() === 'tube' ||
    item.product?.type?.toLowerCase() === 'tube' ||
    size.type?.toLowerCase() === 'tube' ||
    item.product?.valveType ||
    size.valveType ||
    typeof (item.product?.tubeType || size.tubeType) === 'string' ||
    item.product?.productName?.toLowerCase().includes('tube') ||
    item.product?.name?.toLowerCase().includes('tube') ||
    size.productName?.toLowerCase().includes('tube') ||
    size.name?.toLowerCase().includes('tube') ||
    item.sku?.toLowerCase().includes('tube') ||
    size.sku?.toLowerCase().includes('tube')
);

export const isTubeCartItem = (item) => isTubeItem(item, getSize(item));

const getLineTarget = (item) => {
    const size = getSize(item);
    const isTube = isTubeItem(item, size);
    return {
        isTube,
        id: isTube
            ? (size.tubeId || size._id || item.product?.tubeId || item.product?._id)
            : (size._id || item.product?._id)
    };
};

const firstImageUrl = (images) => (typeof images?.[0] === 'string' ? images[0] : images?.[0]?.url);

const getLineImage = (item, isTube) => {
    const product = item.product || {};
    return (isTube
        ? firstImageUrl(product.images) || product.productImages?.[0]
        : product.productImages?.[0] || firstImageUrl(product.images)) || null;
};

export const attachCartImages = (order, cart) => {
    if (!Array.isArray(order?.items) || !Array.isArray(cart)) return order;
    const images = new Map(cart.map((item) => {
        const { isTube, id } = getLineTarget(item);
        return [String(id), getLineImage(item, isTube)];
    }));
    return {
        ...order,
        items: order.items.map((line) => ({
            ...line,
            image: line.image || images.get(String(line.productId || line.tubeId)) || null,
        })),
    };
};

const getItemBrandId = (item, size) =>
    item.product?.brand?._id ||
    item.product?.brandId ||
    (typeof item.product?.brand === 'string' ? item.product.brand : null) ||
    size.brand?._id ||
    size.brandId ||
    (typeof size.brand === 'string' ? size.brand : null) ||
    item.brand?._id ||
    item.brandId ||
    (typeof item.brand === 'string' ? item.brand : null);

export const hasOfferItem = (cart) => cart.some((item) =>
    [item.selectedFront, item.selectedRear, item.selectedGeneric].some((size) => size?.isOfferItem)
);

const getCartLines = (cart) => cart.map((item) => {
    const size = getSize(item);
    const quantity = item.quantity || 1;
    const discount = size.discount || size.discountAmount || item.discount || item.product?.discount || 0;
    const unitPrice = item.price || size.price || 0;
    const unitSale = discount > 0 ? Math.max(0, unitPrice - discount) : unitPrice;
    return { item, size, quantity, total: unitSale * quantity };
});

export const getCartTotals = (cart) => getCartLines(cart).reduce(
    (totals, line) => ({ subtotal: totals.subtotal + line.total, quantity: totals.quantity + line.quantity }),
    { subtotal: 0, quantity: 0 }
);

const formatRupees = (amount) => `₹${Math.ceil(amount).toLocaleString('en-IN')}`;

export const getCouponConditionError = (cart, coupon) => {
    if (!coupon) return '';
    const { subtotal, quantity } = getCartTotals(cart);
    const minOrderValue = Number(coupon.minOrderValue) || 0;
    if (minOrderValue > 0 && subtotal < minOrderValue) {
        return `Add ${formatRupees(minOrderValue - subtotal)} more to use this coupon. Minimum order is ${formatRupees(minOrderValue)}.`;
    }
    const minQuantity = Number(coupon.minQuantity) || 0;
    if (minQuantity > 0 && quantity < minQuantity) {
        const missing = minQuantity - quantity;
        return `Add ${missing} more item${missing === 1 ? '' : 's'} to use this coupon. It needs at least ${minQuantity} items in the cart.`;
    }
    return '';
};

export const getCouponDiscount = (cart, coupon) => {
    if (!coupon || hasOfferItem(cart) || getCouponConditionError(cart, coupon)) return 0;

    const lines = getCartLines(cart);
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);

    const referral = coupon.discountType === 'referral' && coupon.referralReward;
    if (referral) {
        if (Array.isArray(referral.tiers)) {
            const tier = [...referral.tiers]
                .sort((a, b) => (Number(b.minOrderValue) || 0) - (Number(a.minOrderValue) || 0))
                .find((t) => subtotal >= (Number(t.minOrderValue) || 0));
            return Math.min(subtotal, Number(tier?.discount) || 0);
        }
        const discount = lines.reduce((sum, line) => {
            const rate = isTubeItem(line.item, line.size) ? Number(referral.perTube) || 0 : Number(referral.perTyre) || 0;
            return sum + Math.min(line.total, rate * line.quantity);
        }, 0);
        return Math.min(subtotal, Number(referral.maxPerOrder) || Infinity, discount);
    }

    const brandRules = coupon.brand || [];
    const productIds = coupon.productIds || [];
    const ruleDiscount = (rule, line) => rule.discountCategory === 'percentage'
        ? line.total * (rule.discountValue || 0) / 100
        : (rule.discountValue || 0) * line.quantity;

    const discount = !brandRules.length && !productIds.length
        ? (coupon.discountCategory === 'percentage' ? subtotal * (coupon.discountValue || 0) / 100 : coupon.discountValue || 0)
        : lines.reduce((sum, line) => {
            const brandId = getItemBrandId(line.item, line.size);
            const brandRule = brandId && brandRules.find((rule) => String(rule.brandId) === String(brandId));
            if (brandRule) return sum + ruleDiscount(brandRule, line);
            return productIds.includes(getLineTarget(line.item).id) ? sum + ruleDiscount(coupon, line) : sum;
        }, 0);

    return Math.min(subtotal, discount);
};

const NATIVE_CHECKOUT_PATH = '/checkout';
const ATTRIBUTION_KEY = 'gk_attribution';

const captureLandingAttribution = () => {
    const utm = [...new URLSearchParams(window.location.search)].filter(([key]) => key.startsWith('utm_'));
    const current = {
        origin_referrer: document.referrer,
        landing_page: window.location.href,
        ad_source: utm.length ? `?${utm.map(([key, value]) => `${key}=${value}`).join('&')}` : '',
    };
    try {
        const saved = sessionStorage.getItem(ATTRIBUTION_KEY);
        if (saved) return JSON.parse(saved);
        sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(current));
    } catch {
        return current;
    }
    return current;
};

const landingAttribution = typeof window === 'undefined' ? {} : captureLandingAttribution();

let gokwikEventsBound = false;

const useCheckoutStore = create(persist((set, get) => ({
    coupon: null,
    status: 'idle',
    cartId: null,
    order: null,
    notice: null,
    resumeAfterLogin: false,
    popupOpen: false,

    setCoupon: (coupon) => set({ coupon }),
    clearNotice: () => set({ notice: null }),
    closeStatus: () => set({ status: 'idle', order: null }),
    closeCheckout: () => {
        window.gokwikSdk?.close?.();
        set((state) => ({ popupOpen: false, ...(state.status === 'open' && { status: 'idle' }) }));
    },

    startCheckout: async () => {
        const { status, coupon } = get();
        if (status === 'starting' || status === 'confirming') return;

        const { cart, setSliderOpen } = useCartStore.getState();
        if (cart.length === 0) return;

        if (!useAuthStore.getState().isAuthenticated) {
            set({ resumeAfterLogin: true });
            setSliderOpen(false);
            useUiStore.getState().setLoginOpen(true);
            return;
        }

        const couponCondition = getCouponConditionError(cart, coupon);
        const couponBlocked = Boolean(coupon) && (hasOfferItem(cart) || Boolean(couponCondition));
        set({
            status: 'starting',
            order: null,
            ...(couponBlocked && { notice: { type: 'warning', message: couponCondition ? `Offer code not applied: ${couponCondition}` : 'Offer code not applied: your cart already has an exclusive offer discount.' } })
        });
        try {
            const items = cart.map((item) => {
                const { isTube, id } = getLineTarget(item);
                const { offerId } = getSize(item);
                return { ...(isTube ? { tubeId: id } : { productId: id }), quantity: item.quantity, ...(!isTube && offerId && { offerId }) };
            });

            const response = await orderService.startGokwikCheckout({
                items,
                ...(coupon && !couponBlocked && { couponId: coupon._id })
            });

            if (!response?.success) {
                set({ status: 'idle', notice: { type: 'error', message: response?.message || 'Failed to start checkout.' } });
                return;
            }

            const { mid, environment, merchantCheckoutId, phoneNumber } = response.data;
            if (!(await loadGokwik(environment))) {
                set({ status: 'idle', notice: { type: 'error', message: 'Payment gateway failed to load. Please refresh the page and try again.' } });
                return;
            }

            bindGokwikEvents();
            set({ status: 'open', cartId: merchantCheckoutId, popupOpen: true });
            setSliderOpen(false);
            window.gokwikSdk.initCheckout({
                environment,
                type: 'merchantInfo',
                mid,
                ...(phoneNumber && { phoneNumber }),
                merchantParams: { merchantCheckoutId },
                origin_referrer: landingAttribution.origin_referrer || '',
                landing_page: landingAttribution.landing_page || window.location.href,
                ...(landingAttribution.ad_source && { ad_source: landingAttribution.ad_source }),
                nativeCheckoutUrl: `${window.location.origin}${NATIVE_CHECKOUT_PATH}`
            });
        } catch (err) {
            const message = err?.response?.data?.message || '';
            const staleId = err?.response?.status === 404 && message.match(/unavailable for ID: ([a-f\d]{24})/i)?.[1];
            if (staleId) {
                const staleLine = cart.find((item) => getLineTarget(item).id === staleId);
                if (staleLine) useCartStore.getState().removeFromCart(staleLine.id);
                const name = staleLine?.product?.name || staleLine?.product?.productName;
                set({
                    status: 'idle',
                    notice: {
                        type: 'warning',
                        message: staleLine
                            ? `${name || 'An item'} is no longer available, so we removed it from your cart. Please review your cart and checkout again.`
                            : 'An item in your cart is no longer available. Please remove it and try again.'
                    }
                });
                return;
            }
            set({ status: 'idle', notice: { type: 'error', message: message || 'Failed to start checkout. Please try again.' } });
        }
    }
}), {
    name: 'checkout-coupon',
    storage: createJSONStorage(() => sessionStorage),
    partialize: (state) => ({ coupon: state.coupon }),
}));

const confirmOrder = async () => {
    const { cartId } = useCheckoutStore.getState();
    if (!cartId) return;

    useCheckoutStore.setState({ status: 'confirming', cartId: null, popupOpen: false });
    window.gokwikSdk?.close?.();

    try {
        for (let attempt = 0; attempt < 10; attempt++) {
            const res = await orderService.getGokwikCheckout(cartId);
            if (res?.data?.order) {
                const order = attachCartImages(res.data.order, useCartStore.getState().cart);
                await useCartStore.getState().clearCart();
                useCheckoutStore.setState({
                    status: 'placed',
                    order,
                    coupon: null,
                    notice: { type: 'success', message: 'Payment successful! Order placed.' }
                });
                return;
            }
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
        useCheckoutStore.setState({ status: 'idle', notice: { type: 'warning', message: 'Payment received. Your order is still being confirmed, please check My Orders in a minute.' } });
    } catch (err) {
        useCheckoutStore.setState({ status: 'idle', notice: { type: 'error', message: err?.response?.data?.message || 'Could not confirm your order. Please check My Orders.' } });
    }
};

const bindGokwikEvents = () => {
    if (gokwikEventsBound) return;
    gokwikEventsBound = true;

    window.gokwikSdk.on('order-complete', confirmOrder);
    window.gokwikSdk.on('checkout-initiation-failure', () => {
        useCheckoutStore.setState({ notice: { type: 'error', message: 'Could not open checkout. Please try again.' } });
    });
    window.gokwikSdk.on('checkout-close', () => {
        useCheckoutStore.setState((state) => ({ popupOpen: false, ...(state.status === 'open' && { status: 'idle' }) }));
    });
};

useUiStore.subscribe((state, prev) => {
    if (state.isLoginOpen || !prev.isLoginOpen || !useCheckoutStore.getState().resumeAfterLogin) return;
    useCheckoutStore.setState({ resumeAfterLogin: false });
    if (useAuthStore.getState().isAuthenticated) useCheckoutStore.getState().startCheckout();
});

export default useCheckoutStore;
