import React, { useEffect, useState } from "react";
import { MdLocalShipping } from "react-icons/md";
import { deliveryService } from "@/services/deliveryService";
import { toStockGroup } from "@/utils/availability";
import { FREE_DELIVERY_FOR_ALL, TYRE_DELIVERY_CHARGE } from "@/config/fees";
import DeliveryLocationModal from "./DeliveryLocationModal";

export default function DeliveryEstimate({ tyreData, selectedOpposite, formatPrice }) {
    const [delivery, setDelivery] = useState(null);
    const [isLocationOpen, setIsLocationOpen] = useState(false);

    useEffect(() => {
        let active = true;
        deliveryService.detectLocation((location) => {
            if (active) setDelivery(deliveryService.getEstimate(location));
        });
        return () => { active = false; };
    }, []);

    const mainInStock = tyreData?.quantity > 0 || toStockGroup(tyreData?.availability) === "in_stock";
    const oppInStock = !selectedOpposite || selectedOpposite.quantity > 0 || selectedOpposite.availability !== "out_of_stock";
    const isFast = mainInStock && oppInStock && !!delivery?.isFast;
    const place = [delivery?.city, delivery?.pincode].filter(Boolean).join(" ");

    return (
        <>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 lg:py-2.5 backdrop-blur-md">
                <MdLocalShipping className="shrink-0 text-xl text-orange-400 drop-shadow-[0_0_6px_rgba(249,115,22,0.6)]" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-baseline md:gap-2">
                    <p className="text-sm md:text-base font-bold leading-snug text-zinc-200">
                        {FREE_DELIVERY_FOR_ALL ? (
                            <>
                                <span className="text-orange-400">FREE Delivery</span>
                            </>
                        ) : (
                            <>Delivery {formatPrice(TYRE_DELIVERY_CHARGE)}</>
                        )}
                        {delivery
                            ? <>, <span className="whitespace-nowrap">by <span className="font-black text-white">{deliveryService.getByDateText(isFast)}</span></span></>
                            : <span className="text-xs font-medium text-zinc-500"> · checking date…</span>}
                    </p>
                    {place && (
                        <p className="min-w-0 truncate text-[11px] font-medium text-zinc-500">
                            to <span className="font-semibold text-zinc-300">{place}</span>
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => setIsLocationOpen(true)}
                    className="shrink-0 cursor-pointer text-[10px] md:text-[11px] font-black uppercase tracking-wider text-orange-400 underline decoration-orange-400/40 transition-colors hover:text-orange-300"
                >
                    {place ? "Change" : "Enter Pincode"}
                </button>
            </div>

            <DeliveryLocationModal
                isOpen={isLocationOpen}
                onClose={() => setIsLocationOpen(false)}
                onSelect={(location) => setDelivery(deliveryService.getEstimate(location))}
            />
        </>
    );
}
