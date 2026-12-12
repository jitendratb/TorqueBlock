import React from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import { FaMotorcycle } from 'react-icons/fa';
import { GiTyre } from 'react-icons/gi';
import { getTubeLabel } from '@/utils/shoppableVideo';

export default function SpecChips({ size }) {
    const tubeLabel = getTubeLabel(size);
    const chips = [
        size?.size && { key: 'size', label: size.size, Icon: FiMaximize2, highlight: true },
        size?.position && { key: 'position', label: size.position, Icon: FaMotorcycle },
        tubeLabel && { key: 'tube', label: tubeLabel, Icon: GiTyre },
    ].filter(Boolean);

    if (!chips.length) return null;

    return (
        <ul className="flex flex-wrap gap-1.5 pt-0.5" aria-label="Tyre specifications">
            {chips.map(({ key, label, Icon, highlight }) => (
                <li
                    key={key}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md transition-colors ${highlight ? 'border-orange-500/50 bg-orange-500/15 text-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.15)]' : 'border-white/15 bg-white/5 text-zinc-200'}`}
                >
                    <Icon className="shrink-0 text-[11px]" aria-hidden="true" />
                    {label}
                </li>
            ))}
        </ul>
    );
}
