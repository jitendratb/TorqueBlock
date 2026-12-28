import { useRouter } from 'next/navigation';
import React from 'react';
import { FaCheck, FaArrowRight, FaShieldAlt } from "react-icons/fa";
import { IoTicketOutline } from "react-icons/io5";
import { toStockGroup } from "@/utils/availability";

export default function MatchingTyreItem({ item, parentTyre, isSelected, parentAvailability, isOfferItem, isOfferActive, onSelect, formatPrice, onViewDetails, unlock }) {
    const router = useRouter();
    const availability = item.availability;
    const isInStock = availability !== "out_of_stock" && (item.quantity === undefined || item.quantity > 0);
    const isOrderable = isInStock && (parentAvailability ? toStockGroup(availability) === toStockGroup(parentAvailability) : true);

    const discount = item?.discount || 0;
    const price = item?.price || 0;
    const salePrice = discount > 0 ? Math.max(0, price - discount) : price;
    const discountPercentage = (price > 0 && discount > 0) ? Math.round((discount / price) * 100) : 0;

    const availBadgeClass = availability === "in_stock"
        ? "bg-green-500/10 border-green-500/20 text-green-400"
        : availability === "Limited_stock"
            ? "bg-orange-500/10 border-orange-500/20 text-orange-400"
        : availability === "backorder"
            ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
            : availability === "preorder"
                ? "bg-blue-500/10 border-blue-500/20 text-blue-400"
                : "bg-red-500/10 border-red-500/20 text-red-400";

    const availLabel = availability === "in_stock" ? "In Stock"
        : availability === "Limited_stock" ? "Limited Stock"
        : availability === "backorder" ? "Available To Order"
            : availability === "preorder" ? "Pre Order"
                : "Out of Stock";

    const dimClass = !isOrderable ? "opacity-50" : "";

    const handleViewDetails = () => {
        const tyreIdentifier = parentTyre?.identifier || parentTyre?.productIdentifier || "unknown";
        router.push(`/tyres/${tyreIdentifier}/${item?.size?.toLowerCase().replace(/[\s/]/g, '-')}`);
    };


    return (
        <div
            onClick={() => isOrderable && onSelect(isSelected ? null : item)}
            className={`flex flex-col p-3 w-full rounded-2xl border border-white/10 text-left transition-all duration-300 relative group ${!isOrderable
                ? "bg-zinc-900/30 border-white/10 cursor-not-allowed"
                : isSelected
                    ? "bg-orange-500/10 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.15)] cursor-pointer"
                    : "bg-white/5 border-white/5 hover:border-white/15 cursor-pointer"
                }`}
        >
            <div className={`flex justify-between items-center w-full mb-1 ${dimClass}`}>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${isSelected ? "border-orange-500 bg-orange-500" : "border-zinc-700 bg-zinc-950/50"
                    }`}>
                    {isSelected && (
                        <FaCheck className="text-[8px] text-white" />
                    )}
                </div>
                <div className="flex gap-1 md:gap-2">
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border transition-all ${isSelected
                        ? "bg-orange-500/10 border-orange-500/20 text-orange-400"
                        : "bg-white/20 border-white/80 text-white/80 group-hover:text-white"
                        }`}>
                        {item.position}
                    </span>

                    <span className={`inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border transition-all ${availBadgeClass}`}>
                        <FaShieldAlt className="text-[8px]" aria-hidden="true" />
                        {availLabel}
                    </span>
                </div>
            </div>

            <h4 className={`text-base font-black transition-colors tracking-tight mb-1 lg:mb-0 ${dimClass} ${!isOrderable ? "text-zinc-500" : "text-white"}`}>
                {item.size}
            </h4>

            <div className="flex justify-between items-center w-full mt-2 pt-2 lg:mt-1.5 lg:pt-1.5 border-t border-white/5">
                <div className={`flex flex-col ${dimClass}`}>
                    {discount > 0 ? (
                        <div className="flex flex-col">
                            <div className="flex items-baseline gap-1.5">
                                <p className={`text-sm font-black ${!isOrderable ? "text-zinc-500" : "text-orange-300"}`}>
                                    {formatPrice(salePrice)}
                                </p>
                                <span className="text-[10px] text-zinc-500 line-through decoration-red-500/60 font-semibold" aria-label="Original price">
                                    {formatPrice(price)}
                                </span>
                            </div>
                            <span className="text-[9px] font-bold text-emerald-400">
                                Save {formatPrice(discount)} ({discountPercentage}% OFF)
                            </span>
                        </div>
                    ) : (
                        <p className={`text-sm font-black ${!isOrderable ? "text-zinc-500" : "text-orange-400"}`}>
                            {formatPrice(price)}
                        </p>
                    )}
                </div>

                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        handleViewDetails();
                    }}
                    className="group/btn relative overflow-hidden px-2.5 py-1 rounded-md border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 hover:border-orange-500/70 transition-all duration-300 flex items-center gap-1.5 cursor-pointer z-10"
                >
                    <span className="text-[9px] font-black uppercase tracking-widest text-orange-400 group-hover/btn:text-orange-300 transition-colors">
                        View
                    </span>
                    <FaArrowRight className="text-[8px] text-orange-400 group-hover/btn:text-orange-300 transition-all group-hover/btn:translate-x-0.5" />
                </div>
            </div>

            {unlock && (
                <p className={`-mx-3 -mb-3 mt-2.5 flex items-center gap-1.5 rounded-b-2xl border-t border-dashed border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-1.5 text-[10px] font-bold leading-tight text-emerald-400 ${dimClass}`}>
                    {isSelected
                        ? <FaCheck className="shrink-0 text-[9px]" aria-hidden="true" />
                        : <IoTicketOutline className="shrink-0 text-xs" aria-hidden="true" />}
                    {isSelected ? (
                        <span>Set unlocked: <span className="text-emerald-300">{formatPrice(Math.round(unlock.amount))} off</span></span>
                    ) : (
                        <span>Buy as a set, unlock <span className="text-emerald-300">{formatPrice(Math.round(unlock.amount))} off</span></span>
                    )}
                </p>
            )}
        </div>
    );
}
