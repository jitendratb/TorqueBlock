import { FiCalendar } from 'react-icons/fi';

const SIZES = {
  sm: { gap: 'gap-2', disc: 'h-5 w-5', icon: 10, label: 'text-[9px]', value: 'text-[12px]', divider: 'h-3.5' },
  md: { gap: 'gap-2.5', disc: 'h-6 w-6', icon: 12, label: 'text-[10px]', value: 'text-sm', divider: 'h-4' },
};

export default function BrandHeritage({ country, foundedYear, size = 'sm', accent, className = '' }) {
  const place = typeof country === 'string' ? country.trim() : '';
  const year = Number.isInteger(foundedYear) ? foundedYear : null;
  if (!place && !year) return null;

  const s = SIZES[size] || SIZES.sm;
  const discStyle = accent
    ? { background: `${accent}26`, boxShadow: `inset 0 0 0 1px ${accent}4D` }
    : undefined;
  const iconStyle = accent ? { color: `color-mix(in srgb, ${accent} 55%, white)` } : undefined;

  return (
    <ul className={`relative flex max-w-full items-center whitespace-nowrap leading-none ${s.gap} ${className}`}>
      {year && (
        <li className="flex items-center gap-1.5">
          <span
            className={`grid shrink-0 place-items-center rounded-full ${s.disc} ${accent ? '' : 'bg-orange-500/15 ring-1 ring-inset ring-orange-400/30'}`}
            style={discStyle}
          >
            <FiCalendar size={s.icon} aria-hidden="true" className={accent ? undefined : 'text-orange-300'} style={iconStyle} />
          </span>
          <span className="flex items-baseline gap-1">
            <span className={`font-semibold uppercase tracking-[0.16em] text-white/55 ${s.label}`}>Since</span>
            <span className={`font-semibold tabular-nums tracking-[0.04em] text-white ${s.value}`}>{year}</span>
          </span>
        </li>
      )}
      {year && place && <li aria-hidden="true" className={`w-px bg-white ${s.divider}`} />}
      {place && (
        <li className="flex min-w-0 items-center gap-1.5">
          <span className={`truncate font-medium text-white/85 ${s.value}`}>{place}</span>
        </li>
      )}
    </ul>
  );
}
