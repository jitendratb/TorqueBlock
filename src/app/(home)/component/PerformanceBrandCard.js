import Link from 'next/link';
import { FiArrowUpRight, FiCalendar, FiMapPin } from 'react-icons/fi';
import CustomImage from '@/components/molecules/CustomImage';
import { getCategoryPreset } from './performanceBrandPresets';

const MAX_CHIPS = 3;
const MAX_HEADLINE_LINES = 2;

function splitHeadline(headline) {
  if (typeof headline !== 'string') return [];

  return (headline.match(/[^.]+\.?/g) || [])
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, MAX_HEADLINE_LINES);
}

function displayName(name) {
  if (typeof name !== 'string') return '';
  if (name.length > 4 && name === name.toUpperCase()) {
    return name.charAt(0) + name.slice(1).toLowerCase();
  }
  return name;
}

function PerformanceBrandCard({ brand }) {
  if (!brand?._id) return null;

  console.log(brand)

  const name = displayName(brand?.name);
  const headlineLines = splitHeadline(brand?.focusKeyword);
  const styles = (brand?.categories?.slice(0, MAX_CHIPS) || [])
    .map((chip) => ({ id: chip?._id, ...getCategoryPreset(chip?.name) }))
    .filter((style) => style.label);
  const country = typeof brand?.country === 'string' ? brand.country.trim() : '';
  const year = Number.isInteger(brand?.foundedYear) ? brand.foundedYear : null;

console.log(year , country)

  return (
    <Link
      href={`/brands/${brand._id}`}
      className="group relative isolate my-2 block h-[440px] w-full overflow-hidden rounded-[28px] bg-[#0a0c10] ring-1 ring-white/10 transition-[translate,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[translate] hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:h-[480px]"
    >
      <div className="absolute inset-0 -z-10">
        <CustomImage
          src={brand?.brandBanner}
          alt={name}
          fill
          sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 31vw"
          className="h-full w-full"
          imageClassName="object-cover object-center transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] motion-reduce:transition-none"
        />
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/65 via-black/25 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
      />

      <div className="absolute inset-x-0 top-0 flex justify-between items-center gap-2 p-4">
        <div className="relative h-8 w-32 sm:h-9 sm:w-36">
          <CustomImage
            src={brand?.brandLogo}
            alt={`${name} logo`}
            fill
            sizes="144px"
            className="h-full w-full"
            imageClassName="object-contain object-left drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]"
          />
        </div>
        {(year || country) && (
          <ul className="relative flex max-w-full items-center gap-2 whitespace-nowrap leading-none">
            {year && (
              <li className="flex items-center gap-1.5">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange-500/15 ring-1 ring-inset ring-orange-400/30">
                  <FiCalendar size={10} aria-hidden="true" className="text-orange-300" />
                </span>
                <span className="flex items-baseline gap-1">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/55">Since</span>
                  <span className="text-[12px] font-semibold tabular-nums tracking-[0.04em] text-white">{year}</span>
                </span>
              </li>
            )}
            {year && country && <li aria-hidden="true" className="h-3.5 w-px bg-white" />}
            {country && (
              <li className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[12px] font-medium text-white/85">{country}</span>
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="absolute inset-x-3  rounded-[22px] bg-white/10 p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/[0.14] backdrop-blur-xl backdrop-saturate-150 before:pointer-events-none before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent sm:inset-x-4 sm:bottom-4">
        {headlineLines.length > 0 && (
          <h3 className="line-clamp-2 text-[1.125rem] font-semibold leading-[1.3] tracking-[-0.01em] text-white lg:text-[1.2rem]">
            {headlineLines.map((line, i) => (
              <span key={i} className={i > 0 ? 'text-orange-300' : undefined}>
                {i > 0 ? ' ' : ''}
                {line}
              </span>
            ))}
          </h3>
        )}

        {styles.length > 0 && (
          <ul className="mt-3 flex h-5 flex-wrap items-center gap-x-3 overflow-hidden text-[11.5px] font-medium leading-5 text-white/75">
            {styles.map(({ id, label, Icon }) => (
              <li key={id || label} className="flex h-5 items-center gap-1 whitespace-nowrap">
                <Icon size={13} aria-hidden="true" className="shrink-0 text-orange-400" />
                {label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/10 pt-2">
          <span className="min-w-0 truncate text-[13px] font-semibold text-white">
            Shop {name}
            <span className="ml-1.5 text-white/50 transition-colors duration-500 group-hover:text-white/80">tyres</span>
          </span>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 transition-colors duration-500 group-hover:bg-orange-500 group-hover:text-white"
          >
            <FiArrowUpRight size={17} className="transition-transform duration-500 group-hover:rotate-45" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default PerformanceBrandCard;
