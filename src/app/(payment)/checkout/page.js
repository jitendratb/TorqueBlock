import React from 'react';
import CheckoutClient from '@/app/(shop)/Components/Checkout/CheckoutClient';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Checkout',
    description: 'Complete your purchase of premium, high-performance motorcycle tyres on Torque Block with encrypted 256-bit security.',
    path: '/checkout',
    noIndex: true,
});

export default function CheckoutPage() {
    return (
        <main className="relative overflow-hidden pb-4">
            <Breadcrumb items={[{ label: 'Checkout', href: '/checkout' }]} />
            <CheckoutClient />
        </main> 
    );
}