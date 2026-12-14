import TorqueBlockApi from '@/lib/api';

class CouponService {
    async applyCoupon(couponCode, totals = {}) {
        try {
            const response = await TorqueBlockApi.post('/coupon-v2/apply-coupon', { name: couponCode, ...totals });
            return response;
        } catch (error) {
            console.error('Error applying coupon:', error);
            throw error;
        }
    }

    async getPublicCoupons() {
        const response = await TorqueBlockApi.get('/coupon-v2/public');
        return response?.data || [];
    }
}

const couponServiceInstance = new CouponService();
export default couponServiceInstance;
