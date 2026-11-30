import TorqueBlockApi from '@/lib/api';

class ReferralService {
    async getMyReferral() {
        try {
            return await TorqueBlockApi.get('/referral/me');
        } catch (error) {
            console.error('Error fetching referral details:', error);
            throw error;
        }
    }

    async requestWithdrawal(payload) {
        try {
            return await TorqueBlockApi.post('/referral/withdrawals', payload);
        } catch (error) {
            console.error('Error requesting withdrawal:', error);
            throw error;
        }
    }
}

const referralService = new ReferralService();
export default referralService;
