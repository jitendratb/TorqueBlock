"use client";

import SantaHat from "./SantaHat";
import useFestiveSeason from "@/hooks/useFestiveSeason";

export default function LogoFrost() {
  const season = useFestiveSeason();
  if (!season) return null;

  return (
    <>
      <span aria-hidden="true" className="festive-logo-snow" />
      <span aria-hidden="true" className="festive-logo-icicles" />
      {season === "christmas" && (
        <SantaHat className="festive-hat left-[6px] -top-[14px] w-[28px] md:left-[8px] md:-top-[17px] md:w-[36px]" />
      )}
    </>
  );
}
