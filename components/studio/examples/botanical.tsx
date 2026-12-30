"use client";

// A compact version of Flourish UI's Botanical Pixel Dispersion.
// Place flourish-flower.webp in public, or supply another photo on a white background.
import { useEffect, useRef } from "react";

export function BotanicalPixelDispersion({
  tile = 5,
  radius = 90,
  force = 60,
  replay = 0,
  src = "/flourish-flower.webp",
} = {}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const burst = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const photo = new Image();
    const size = Math.max(3, tile);
    const width = 600,
      height = 310;
    let frame = 0,
      last = 0;
    type Pixel = {
      x: number;
      y: number;
      dx: number;
      dy: number;
      vx: number;
      vy: number;
      color: string;
    };
    const pixels: Pixel[] = [];

    function paint(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const friction = Math.pow(0.82, dt);
      const stop = reduced.matches;
      let active = false;
      for (const p of pixels) {
        if (stop) p.dx = p.dy = p.vx = p.vy = 0;
        p.vx = (p.vx - p.dx * 0.055 * dt) * friction;
        p.vy = (p.vy - p.dy * 0.055 * dt) * friction;
        p.dx += p.vx * dt;
        p.dy += p.vy * dt;
        if (Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.vx) + Math.abs(p.vy) > 0.07) active = true;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x + p.dx, p.y + p.dy, size - 0.4, size - 0.4);
      }
      if (active) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      paint(Math.min(2, (now - last) / 16.67));
      last = now;
    }
    function scatter(x: number, y: number, power: number, reach: number) {
      if (reduced.matches) {
        // Reduced motion gets a single, static negative print on activation.
        if (power > force * 0.2) canvas!.style.filter = canvas!.style.filter ? "" : "invert(1)";
        return;
      }
      for (const p of pixels) {
        const dx = p.x + p.dx - x,
          dy = p.y + p.dy - y;
        const distance = Math.hypot(dx, dy);
        if (distance > reach) continue;
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.65;
        const speed = power * (1 - distance / reach) * (0.4 + Math.random());
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const animate = () => scatter(348, 87, force * 0.51, radius * 2);
    function interact(event: PointerEvent) {
      const box = canvas!.getBoundingClientRect();
      const tap = event.type === "pointerdown";
      scatter(
        ((event.clientX - box.left) * width) / box.width,
        ((event.clientY - box.top) * height) / box.height,
        force * (tap ? 0.64 : 0.17),
        radius * (tap ? 1.6 : 1),
      );
    }
    photo.onload = () => {
      const sample = document.createElement("canvas");
      const cols = Math.ceil(width / size);
      sample.width = cols;
      sample.height = Math.ceil(height / size);
      const brush = sample.getContext("2d");
      if (!brush) return;
      const w = (sample.height * photo.naturalWidth) / photo.naturalHeight;
      brush.drawImage(photo, (cols - w) / 2, 0, w, sample.height);
      const data = brush.getImageData(0, 0, cols, sample.height).data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2];
        if (!data[i + 3] || (Math.max(r, g, b) - Math.min(r, g, b) < 17 && r > 155)) continue;
        pixels.push({
          x: ((i / 4) % cols) * size,
          y: Math.floor(i / 4 / cols) * size,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
          color: "rgb(" + r + "," + g + "," + b + ")",
        });
      }
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      paint(0);
      burst.current = animate;
      if (replay && !reduced.matches) animate();
    };
    photo.src = src;
    canvas.addEventListener("pointerdown", interact);
    canvas.addEventListener("pointermove", interact);
    return () => {
      photo.onload = null;
      burst.current = null;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", interact);
      canvas.removeEventListener("pointermove", interact);
    };
  }, [src, tile, force, radius, replay]);
  return (
    <canvas
      ref={ref}
      width={1200}
      height={620}
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        cursor: "crosshair",
        touchAction: "pan-y",
      }}
      tabIndex={0}
      role="button"
      aria-label="Play flower effect"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          burst.current?.();
        }
      }}
    />
  );
}
