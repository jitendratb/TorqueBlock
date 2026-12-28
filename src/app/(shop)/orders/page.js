import React from "react";
import OrdersClient from "../Components/Orders/OrdersClient";
import Breadcrumb from "@/components/atoms/BreadCrumb";
import orderService from "@/services/orderService";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
    title: "My Orders",
    description: "Track and manage your tyre orders, check shipping status, and view past invoices.",
    path: "/orders",
    noIndex: true,
});

export default async function MyOrdersPage() {
    let initialOrders = [];

    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("authToken")?.value;

        if (token) {
            initialOrders = await orderService.getOrderHistory(1, 10, undefined, undefined, { token });
        }
    } catch (error) {
        unstable_rethrow(error);
        console.error("Error loading orders on server:", error);
    }


    return (
        <main className="">
            <Breadcrumb items={[{ label: "My Orders", href: "/orders" }]} />
            <OrdersClient initialOrders={initialOrders} />
        </main>
    );
}
