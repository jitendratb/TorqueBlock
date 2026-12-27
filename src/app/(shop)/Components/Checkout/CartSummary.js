"use client";

import React, { useMemo } from 'react';
import useCartStore from '@/stores/cartStore';
import CartItem from '@/components/molecules/CartItem';
import { formatPrice } from '@/utils/formatPrice';
import { IoReceiptOutline } from 'react-icons/io5';
import PriceBreakdown from '@/components/molecules/PriceBreakdown';

export default function CartSummary({
    subtotal,
    deliveryCharge,
    couponDiscount = 0,
    couponName,
    couponNote,
    freeDeliveryLabel = '',
    waivedDeliveryCharge = 0
}) {
    const { cart, removeFromCart, updateQuantity, getCartOriginalTotal } = useCartStore();
    const itemCount = useMemo(() => cart.reduce((sum, item) => sum + (item.quantity || 1), 0), [cart]);

    return (
        <section className="bg-white/10 border border-white/5 rounded-xl p-4 backdrop-blur-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <IoReceiptOutline className="text-orange-500 text-lg" />
                <h2 className="text-xs md:text-sm font-black md:uppercase md:tracking-widest text-white">
                    Order Summary
                </h2>
            </div>

            <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
                {cart.map((item) => (
                    <CartItem
                        key={item.id}
                        item={item}
                        formatPrice={formatPrice}
                        updateQuantity={updateQuantity}
                        removeFromCart={removeFromCart}
                    />
                ))}
            </div>

            <PriceBreakdown
                itemCount={itemCount}
                originalTotal={getCartOriginalTotal()}
                subtotal={subtotal}
                couponDiscount={couponDiscount}
                couponName={couponName}
                couponNote={couponNote}
                deliveryCharge={deliveryCharge}
                freeDeliveryLabel={freeDeliveryLabel}
                waivedDeliveryCharge={waivedDeliveryCharge}
            />
        </section>
    );
}
