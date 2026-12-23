"use client";

import { PiConfettiFill, PiTreeEvergreenFill } from "react-icons/pi";
import useFestiveSeason from "@/hooks/useFestiveSeason";
import { getFestiveGreeting } from "@/config/festive";

export default function FestiveGreeting({ initialSeason = null, variant = "pill", className = "" }) {
  const season = useFestiveSeason(initialSeason);
  const greeting = getFestiveGreeting(season);
  if (!greeting) return null;

  const Icon = season === "christmas" ? PiTreeEvergreenFill : PiConfettiFill;
  const iconColor = season === "christmas" ? "text-emerald-400" : "text-amber-300";

  if (variant === "text") {
    return (
      <p className={`inline-flex items-center gap-1.5 text-xs md:text-sm text-zinc-300 ${className}`}>
        <Icon aria-hidden="true" className={`shrink-0 ${iconColor}`} />
        <span>
          {greeting.title} {greeting.rest} from Torque Block
        </span>
      </p>
    );
  }

  return (
    <p className={`festive-greeting relative isolate inline-flex w-fit max-w-full items-center gap-2 overflow-hidden rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-bold tracking-wide text-white shadow-lg shadow-black/30 backdrop-blur-md animate-slide-down-fade ${className}`}>
      <Icon aria-hidden="true" className={`shrink-0 text-sm ${iconColor}`} />
      <span className="truncate">
        <span className={season === "christmas" ? "text-red-400" : "text-amber-300"}>{greeting.title}</span>{" "}
        <span className="text-white/85">{greeting.rest}</span>
      </span>
    </p>
  );
}
