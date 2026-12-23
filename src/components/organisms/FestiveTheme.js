"use client";

import { useEffect } from "react";
import useFestiveSeason from "@/hooks/useFestiveSeason";

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seededRandom(2027);

const PARTICLES = Array.from({ length: 90 }, (_, i) => {
  const duration = 9 + rand() * 10;
  return {
    tone: i % 4,
    flake: i % 6 === 0,
    style: {
      "--x": `${(rand() * 100).toFixed(2)}%`,
      "--s": `${(2 + rand() * 4.5).toFixed(1)}px`,
      "--d": `${duration.toFixed(1)}s`,
      "--delay": `-${(rand() * duration).toFixed(1)}s`,
      "--drift": `${Math.round(rand() * 80 - 40)}px`,
      "--sway": `${(2.5 + rand() * 3).toFixed(1)}s`,
      "--o": (0.5 + rand() * 0.45).toFixed(2),
    },
  };
});

const BULBS = Array.from({ length: 36 }, (_, i) => i);

export default function FestiveTheme() {
  const season = useFestiveSeason();

  useEffect(() => {
    if (!season) return;
    const root = document.documentElement;
    root.dataset.festive = season;
    return () => {
      delete root.dataset.festive;
    };
  }, [season]);

  if (!season) return null;

  return (
    <>
      <div aria-hidden="true" className={`festive-fall festive-fall--${season}`}>
        {PARTICLES.map((p, i) => (
          <span key={i} className="festive-particle" data-tone={p.tone} data-flake={p.flake || undefined} style={p.style} />
        ))}
      </div>
      <div aria-hidden="true" className={`festive-lights festive-lights--${season}`}>
        {BULBS.map((i) => (
          <span key={i} className="festive-bulb" />
        ))}
      </div>
    </>
  );
}
