"use client";

import { useEffect, useRef } from "react";
import useFestiveSeason from "@/hooks/useFestiveSeason";

const W = 1600;
const H = 80;
const COL = 2;

const wave = (x, parts) => parts.reduce((sum, [a, f, p]) => sum + a * Math.sin((2 * Math.PI * f * x) / W + p), 0);
const heap = (x, list) => list.reduce((sum, [h, c, w]) => sum + h * Math.exp(-(((x - c) / w) ** 2)), 0);

const backTop = (x) => 41 + wave(x, [[5, 1.7, 1.9], [3, 4.3, 0.3], [1, 6.1, 2.2]]) - heap(x, [[22, 0, 190], [20, W, 200], [7, 560, 120], [6, 1060, 130]]);
const frontTop = (x) => 52 + wave(x, [[4, 1.3, 0.7], [2.5, 3.7, 2.1], [1, 6.1, 0.4]]) - heap(x, [[30, 0, 150], [26, W, 170], [8, 330, 110], [6, 1200, 120], [4, 780, 90]]);

function createPile(canvas, wrap) {
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0;
  let h = 0;
  let cols = 0;
  let base;
  let height;
  let smooth;
  let backPath;
  let frontFill;
  let backFill;
  let maxGrowth = 0;
  let floor = 0;
  let sparkles = [];
  let flakes = [];
  let spawnDebt = 0;
  let raf = 0;
  let last = 0;
  let running = false;

  const surfaceY = (i) => floor - height[Math.max(0, Math.min(cols - 1, i))];

  function setup() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    floor = Math.min(h, window.matchMedia("(min-width: 768px)").matches ? 100 : 72);
    const pileH = floor * 0.8;
    maxGrowth = floor * 0.18;
    cols = Math.ceil(w / COL) + 1;
    base = new Float32Array(cols);
    height = new Float32Array(cols);
    smooth = new Float32Array(cols);
    backPath = new Path2D();
    backPath.moveTo(0, h);
    for (let i = 0; i < cols; i++) {
      const u = ((i * COL) / w) * W;
      base[i] = ((H - frontTop(u)) / H) * pileH;
      height[i] = base[i];
      backPath.lineTo(i * COL, floor - ((H - backTop(u)) / H) * pileH);
    }
    backPath.lineTo(w, h);
    backPath.closePath();

    const extended = h > floor + 1;
    const gradTop = floor - pileH;
    const gradEnd = extended ? floor + 14 : floor;
    const at = (y) => Math.min(1, Math.max(0, (y - gradTop) / (gradEnd - gradTop)));
    backFill = ctx.createLinearGradient(0, gradTop, 0, gradEnd);
    backFill.addColorStop(0, "rgba(232, 240, 250, 0.9)");
    backFill.addColorStop(at(floor), "rgba(174, 196, 220, 0.9)");
    if (extended) backFill.addColorStop(1, "rgba(174, 196, 220, 0)");
    frontFill = ctx.createLinearGradient(0, gradTop, 0, gradEnd);
    frontFill.addColorStop(0, "#ffffff");
    frontFill.addColorStop(at(floor - pileH * 0.55), "#f3f8fd");
    frontFill.addColorStop(at(floor), "#c9dbee");
    if (extended) frontFill.addColorStop(1, "rgba(201, 219, 238, 0)");

    sparkles = Array.from({ length: Math.round(w / 28) }, () => ({
      i: Math.floor(Math.random() * cols),
      depth: 3 + Math.random() * 14,
      r: 0.5 + Math.random() * 0.9,
      a: 0.45 + Math.random() * 0.5,
      speed: 1 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    }));
    flakes = [];
    return true;
  }

  function spawn() {
    flakes.push({
      x: Math.random() * w,
      y: -4,
      vy: 22 + Math.random() * 26,
      r: 1 + Math.random() * 1.5,
      a: 0.55 + Math.random() * 0.4,
      sway: 4 + Math.random() * 10,
      swaySpeed: 0.8 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      age: 0,
      landed: false,
      life: 0,
    });
  }

  function deposit(center, amount) {
    if (height[center] - base[center] > maxGrowth) return;
    const spread = 12;
    for (let k = -spread; k <= spread; k++) {
      const i = center + k;
      if (i < 0 || i >= cols) continue;
      height[i] += amount * Math.exp(-((k / (spread / 2)) ** 2));
    }
    const limit = 0.3 * COL;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = Math.max(0, center - spread - 8); i < Math.min(cols - 1, center + spread + 8); i++) {
        const diff = (height[i] - base[i]) - (height[i + 1] - base[i + 1]);
        if (Math.abs(diff) > limit) {
          const move = (Math.abs(diff) - limit) / 2;
          if (diff > 0) {
            height[i] -= move;
            height[i + 1] += move;
          } else {
            height[i] += move;
            height[i + 1] -= move;
          }
        }
      }
    }
  }

  function settle() {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < cols - 1; i++) {
        smooth[i] = (height[i - 1] - base[i - 1]) + (height[i + 1] - base[i + 1]) - 2 * (height[i] - base[i]);
      }
      for (let i = 1; i < cols - 1; i++) height[i] += 0.2 * smooth[i];
    }
  }

  function surfacePath() {
    const path = new Path2D();
    path.moveTo(0, surfaceY(0));
    for (let i = 1; i < cols - 1; i++) {
      const x = i * COL;
      path.quadraticCurveTo(x, surfaceY(i), x + COL / 2, (surfaceY(i) + surfaceY(i + 1)) / 2);
    }
    path.lineTo(w, surfaceY(cols - 1));
    return path;
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = backFill;
    ctx.fill(backPath);

    const ridge = surfacePath();
    const body = new Path2D(ridge);
    body.lineTo(w, h);
    body.lineTo(0, h);
    body.closePath();
    ctx.fillStyle = frontFill;
    ctx.fill(body);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 1.5;
    ctx.stroke(ridge);

    for (const s of sparkles) {
      const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(time * 0.001 * s.speed + s.phase);
      ctx.globalAlpha = s.a * twinkle;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s.i * COL, surfaceY(s.i) + s.depth, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of flakes) {
      const fadeIn = Math.min(1, f.age / 0.8);
      const fadeOut = f.landed ? Math.max(0, f.life / 0.7) : 1;
      ctx.globalAlpha = f.a * fadeIn * fadeOut;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(f.drawX, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(time) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
    last = time;

    spawnDebt += dt * (w / 1440) * 8;
    while (spawnDebt >= 1) {
      spawnDebt -= 1;
      spawn();
    }

    for (const f of flakes) {
      f.age += dt;
      f.drawX = f.x + Math.sin(f.age * f.swaySpeed + f.phase) * f.sway;
      const i = Math.round(f.drawX / COL);
      if (!f.landed) {
        f.y += f.vy * dt;
        if (f.y + f.r >= surfaceY(i)) {
          f.landed = true;
          f.life = 0.7;
          f.y = surfaceY(i) - f.r * 0.5;
          deposit(Math.max(0, Math.min(cols - 1, i)), 1.1 + f.r * 0.5);
        }
      } else {
        f.life -= dt;
        f.y = surfaceY(i) - f.r * 0.5;
      }
    }
    flakes = flakes.filter((f) => !f.landed || f.life > 0);
    settle();
    draw(time);
  }

  function start() {
    if (running || reduceMotion || !cols) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  return {
    resize() {
      if (setup()) draw(performance.now());
    },
    start,
    stop,
  };
}

export default function SnowDrift() {
  const season = useFestiveSeason();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!season || !wrap || !canvas) return;

    const pile = createPile(canvas, wrap);
    pile.resize();

    const resizeObserver = new ResizeObserver(() => pile.resize());
    resizeObserver.observe(wrap);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) pile.start();
      else pile.stop();
    });
    intersectionObserver.observe(wrap);

    return () => {
      pile.stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [season]);

  if (!season) return null;

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none relative z-[36] h-[72px] w-full md:h-[100px] print:hidden [body:has([data-sticky-buy-bar])_&]:-mb-[calc(128px+env(safe-area-inset-bottom))] [body:has([data-sticky-buy-bar])_&]:h-[calc(200px+env(safe-area-inset-bottom))] md:[body:has([data-sticky-buy-bar])_&]:-mb-[104px] md:[body:has([data-sticky-buy-bar])_&]:h-[204px]">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
