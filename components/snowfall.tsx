"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  crystal: boolean;
};

// Draw the six branches once, then reuse the path at different scales.
function snowCrystal() {
  const path = new Path2D();
  for (let branch = 0; branch < 6; branch++) {
    const angle = (branch * Math.PI) / 3;
    const x = Math.cos(angle),
      y = Math.sin(angle);
    path.moveTo(0, 0);
    path.lineTo(x * 6, y * 6);
    path.moveTo(x * 4.8 - y * 1.65, y * 4.8 + x * 1.65);
    path.lineTo(x * 3, y * 3);
    path.lineTo(x * 4.8 + y * 1.65, y * 4.8 - x * 1.65);
  }
  return path;
}

function startSnow(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const flakes: Flake[] = [];
  const crystal = snowCrystal();
  const pointer = { x: -1000, y: -1000, vx: 0, vy: 0, time: -1000 };
  // Theme changes only affect the palette. Keep the existing snow in place.
  let dark = document.documentElement.classList.contains("dark");
  const theme = new MutationObserver(() => {
    dark = document.documentElement.classList.contains("dark");
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const step = 6;
  const delay = 3; // seconds of visible snowfall before the first deposits
  let elapsed = 0;
  let bank = new Float32Array(0);
  let target = new Float32Array(0);
  let width = 0,
    height = 0,
    limit = 0,
    frame = 0,
    last = 0;

  function spawn(initial = false): Flake {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -10,
      vx: 0,
      vy: 0,
      size: 0.65 + depth * 1.32,
      phase: Math.random() * Math.PI * 2,
      crystal: Math.random() < 0.12,
    };
  }

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const f of flakes) {
      f.x *= w / width;
      f.y *= h / height;
    }
    width = w;
    height = h;
    limit = Math.min(24, height * 0.028);
    const count = Math.min(230, Math.max(46, Math.round((w * h) / 6200)));
    if (flakes.length > count) flakes.length = count;
    while (flakes.length < count) flakes.push(spawn(true));
    const cells = Math.ceil(width / step) + 1;
    const resample = (previous: Float32Array) =>
      Float32Array.from({ length: cells }, (_, i) => {
        const old = previous[Math.round((i * (previous.length - 1)) / (cells - 1))];
        return Math.min(limit, old ?? 0);
      });
    bank = resample(bank);
    target = resample(target);
  }

  function point(e: PointerEvent) {
    const now = performance.now();
    const dt = Math.max(12, now - pointer.time);
    pointer.vx = Math.max(-1, Math.min(1, (e.clientX - pointer.x) / dt));
    pointer.vy = Math.max(-1, Math.min(1, (e.clientY - pointer.y) / dt));
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.time = now;
  }

  // Spread a landing across neighboring cells so individual drifts merge.
  function land(index: number, size: number) {
    if (elapsed <= delay) return;
    const ramp = Math.min(1, (elapsed - delay) / 4);
    const spread = 4 + Math.floor(size * 2);
    for (let j = -spread; j <= spread; j++) {
      const i = index + j;
      if (i < 0 || i >= bank.length) continue;
      const cap = limit * (0.76 + 0.13 * Math.sin(i * 0.12) + 0.09 * Math.sin(i * 0.41));
      const deposit = ramp * size * 0.32 * (1 + Math.cos((j * Math.PI) / spread));
      target[i] += Math.max(0, 1 - target[i] / cap) * deposit;
    }
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 60 - 1) return;
    const dt = Math.min(0.042, (now - last) / 1000);
    elapsed += dt;
    last = now;
    const time = now / 1000;
    const influence = Math.max(0, 1 - (now - pointer.time) / 560);
    const wind = Math.sin(time * 0.56) * 8 + 4;
    const brush = Math.min(90, width * 0.17);
    const drag = Math.exp(-3.1 * dt);
    const c = ctx;
    c.clearRect(0, 0, width, height);
    c.fillStyle = c.strokeStyle = dark ? "#f0f7ff" : "#7898be";
    for (const f of flakes) {
      const dx = f.x - pointer.x,
        dy = f.y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (influence && d2 < brush * brush) {
        const d = Math.max(1, Math.sqrt(d2));
        const push = (1 - d / brush) * influence * dt;
        f.vx += ((dx / d) * 640 + pointer.vx * 350) * push;
        f.vy += ((dy / d) * 540 + pointer.vy * 210) * push;
      }
      f.x += dt * (wind + Math.sin(time + f.phase) * 15 + f.vx);
      f.y += dt * (14 + 23 * f.size + f.vy);
      f.vx *= drag;
      f.vy *= drag;
      if (f.x < 0) f.x += width;
      if (f.x >= width) f.x -= width;
      const column = Math.round(f.x / step);
      if (f.y >= height - bank[column]) {
        land(column, f.crystal ? 2.4 : f.size);
        Object.assign(f, spawn());
        continue;
      }
      // Keep the reading column clear while leaving the sky and margins lively.
      const offset = f.x - width / 2;
      const overText =
        (Math.abs(offset) < 342 && f.y > coverBottom) ||
        (offset > 356 && offset < 518 && f.y > height * 0.2 && f.y < height * 0.2 + 380);
      c.globalAlpha =
        (f.crystal ? 0.85 : 0.2 + 0.26 * (f.size - 0.65)) *
        (overText ? 0.34 : 1) *
        (dark ? 1 : 0.78);
      if (f.crystal) {
        c.save();
        c.translate(f.x, f.y);
        c.rotate(f.phase + time * 0.46);
        const scale = 0.48 + f.size * 0.27;
        c.scale(scale, scale);
        c.lineWidth = 1.1;
        c.stroke(crystal);
        c.restore();
      } else {
        c.beginPath();
        c.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (elapsed <= delay) return;
    const gap = height - pointer.y;
    const settle = 1 - Math.exp(-dt / 0.55);
    const sweep = 1 - Math.exp(-dt / 0.09);
    for (let i = 0; i < bank.length; i++) {
      if (influence && gap < limit + 26) {
        const distance = Math.abs(pointer.x - i * step);
        if (distance < brush) target[i] *= Math.exp(-dt * 14 * influence * (1 - distance / brush));
      }
      // Land softly, but let the cursor push a furrow through the snow immediately.
      bank[i] += (target[i] - bank[i]) * (target[i] < bank[i] ? sweep : settle);
    }

    c.globalAlpha = 1;
    c.beginPath();
    c.moveTo(0, height - bank[0]);
    for (let i = 0; i < bank.length - 1; i++) {
      c.quadraticCurveTo(
        i * step,
        height - bank[i],
        (i + 0.5) * step,
        height - (bank[i] + bank[i + 1]) / 2,
      );
    }
    c.lineTo((bank.length - 1) * step, height - bank[bank.length - 1]);
    c.lineTo(width, height);
    c.lineTo(0, height);
    c.closePath();
    c.fillStyle = dark ? "#cad9ec" : "#d6e5f7";
    c.fill();
    // Keep highlights inside the snow so bare patches stay completely transparent.
    c.save();
    c.clip();
    c.lineWidth = 2.4;
    c.strokeStyle = dark ? "#f3f8ff" : "#b0c8e5";
    c.stroke();
    c.restore();
  }

  const cover = canvas.previousElementSibling;
  let coverBottom = 0;
  const measure = () => {
    coverBottom = cover?.getBoundingClientRect().bottom ?? 0;
  };
  function resume() {
    cancelAnimationFrame(frame);
    if (!document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  const observer = new ResizeObserver(() => {
    resize();
    measure();
  });
  observer.observe(canvas);
  if (cover) observer.observe(cover);
  resize();
  measure();
  resume();
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("pointermove", point, { passive: true });
  window.addEventListener("pointerdown", point, { passive: true });
  document.addEventListener("visibilitychange", resume);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    theme.disconnect();
    window.removeEventListener("scroll", measure);
    window.removeEventListener("pointermove", point);
    window.removeEventListener("pointerdown", point);
    document.removeEventListener("visibilitychange", resume);
  };
}

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = reduced.matches ? undefined : startSnow(canvas, ctx);
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      stop?.();
      reduced.removeEventListener("change", sync);
    };
  }, []);
  return <canvas aria-hidden className="snowfall" ref={ref} />;
}
