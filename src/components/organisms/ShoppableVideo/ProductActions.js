import React from 'react';
import Link from 'next/link';
import { FiShoppingCart } from 'react-icons/fi';

export default function ProductActions({ href, showAddToCart, buyable, availability, isSet, onAddToCart, onClose, compact }) {
    const buttonSize = compact ? 'py-2.5 text-[11px]' : 'py-3 text-xs';

    return (
        <div className={`grid gap-2 ${showAddToCart && href ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {href && (
                <Link
                    href={href}
                    onClick={onClose}
                    className={`flex w-full items-center justify-center rounded-xl border border-white/20 bg-white/5 font-black uppercase tracking-wider text-white transition-colors hover:bg-white/15 ${buttonSize}`}
                >
                    View Details
                </Link>
            )}
            {showAddToCart && (buyable ? (
                <button
                    type="button"
                    onClick={onAddToCart}
                    className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-orange-500 font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(249,115,22,0.35)] transition-all hover:bg-orange-600 ${buttonSize}`}
                >
                    <FiShoppingCart className="text-sm" aria-hidden="true" />
                    {isSet ? 'Add Set to Cart' : 'Add to Cart'}
                </button>
            ) : (
                <button type="button" disabled className={`w-full cursor-not-allowed rounded-xl bg-zinc-800 font-black uppercase tracking-wider text-zinc-400 ${buttonSize}`}>
                    {availability || 'Unavailable'}
                </button>
            ))}
        </div>
    );
}
