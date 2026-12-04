"use client";

import { useEffect, useRef } from 'react';
import useCheckoutStore from '@/stores/checkoutStore';
import { useToast } from '@/context/ToastContext';
import PaymentVerifyingState from './PaymentVerifyingState';
import OrderSuccessView from './OrderSuccessView';

const TITLE_ID = 'checkout-status-title';

export default function CheckoutStatus() {
    const toast = useToast();
    const status = useCheckoutStore((state) => state.status);
    const order = useCheckoutStore((state) => state.order);
    const notice = useCheckoutStore((state) => state.notice);
    const clearNotice = useCheckoutStore((state) => state.clearNotice);
    const closeStatus = useCheckoutStore((state) => state.closeStatus);
    const dialogRef = useRef(null);

    const isPlaced = status === 'placed' && Boolean(order);
    const isOpen = status === 'confirming' || isPlaced;

    useEffect(() => {
        if (!notice) return;
        toast[notice.type]?.(notice.message);
        clearNotice();
    }, [notice, toast, clearNotice]);

    useEffect(() => {
        if (!isOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isPlaced) return;
        dialogRef.current?.focus();
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') closeStatus();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPlaced, closeStatus]);

    if (!isOpen) return null;

    const closeOnLinkClick = (event) => {
        const link = event.target.closest('a');
        if (link && link.target !== '_blank') closeStatus();
    };

    return (
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={isPlaced ? TITLE_ID : undefined}
            aria-label={isPlaced ? undefined : 'Confirming your payment'}
            tabIndex={-1}
            className="fixed inset-0 z-[110] overflow-y-auto overscroll-contain bg-white/10 px-3 py-6 outline-none sm:px-4 lg:py-4 backdrop-blur-xl"
        >
            {isPlaced
                ? (
                    <div onClickCapture={closeOnLinkClick}>
                        <OrderSuccessView orderDetails={order} onClose={closeStatus} titleId={TITLE_ID} />
                    </div>
                )
                : <PaymentVerifyingState gateway="GoKwik" />}
        </div>
    );
}
