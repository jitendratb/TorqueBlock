"use client";

import { useEffect } from 'react';
import useCheckoutStore from '@/stores/checkoutStore';
import { useToast } from '@/context/ToastContext';
import PaymentVerifyingState from './PaymentVerifyingState';
import OrderSuccessView from './OrderSuccessView';

export default function CheckoutStatus() {
    const toast = useToast();
    const status = useCheckoutStore((state) => state.status);
    const order = useCheckoutStore((state) => state.order);
    const notice = useCheckoutStore((state) => state.notice);
    const clearNotice = useCheckoutStore((state) => state.clearNotice);
    const closeStatus = useCheckoutStore((state) => state.closeStatus);

    useEffect(() => {
        if (!notice) return;
        toast[notice.type]?.(notice.message);
        clearNotice();
    }, [notice, toast, clearNotice]);

    if (status !== 'confirming' && !(status === 'placed' && order)) return null;

    const closeOnLinkClick = (event) => {
        if (event.target.closest('a')) closeStatus();
    };

    return (
        <div className="fixed inset-0 z-[110] overflow-y-auto overscroll-contain bg-black/90 backdrop-blur-xl px-4 py-6">
            {status === 'confirming'
                ? <PaymentVerifyingState gateway="GoKwik" />
                : (
                    <div onClickCapture={closeOnLinkClick}>
                        <OrderSuccessView orderDetails={order} />
                    </div>
                )}
        </div>
    );
}
