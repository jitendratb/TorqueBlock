import React from 'react';
import Link from 'next/link';
import CustomImage from '@/components/molecules/CustomImage';
import { formatPrice } from '@/utils/formatPrice';
import { getFamilyHref, getFamilyImage } from '@/utils/shoppableVideo';

export default function FamilyPanel({ families, compact, onClose }) {
    const list = compact ? families.slice(0, 1) : families;
    return (
        <div className={compact ? 'space-y-2' : 'space-y-3 p-5'}>
            {!compact && <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Featured Tyres</h3>}
            {list.map((family) => {
                const href = getFamilyHref(family);
                return (
                    <div key={family._id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1">
                            <CustomImage src={getFamilyImage(family)} alt={family.productName || 'Tyre'} fill sizes="56px" imageClassName="object-contain" />
                        </div>
                        <div className="min-w-0 flex-1">
                            {family.brand?.name && <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">{family.brand.name}</p>}
                            <p className="truncate text-sm font-black text-white">{family.productName}</p>
                            {family.startingPrice > 0 && <p className="text-xs text-zinc-400">From {formatPrice(family.startingPrice)}</p>}
                        </div>
                        {href && (
                            <Link href={href} onClick={onClose} className="shrink-0 rounded-lg bg-orange-500 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-white transition-colors hover:bg-orange-600">
                                View Sizes
                            </Link>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
