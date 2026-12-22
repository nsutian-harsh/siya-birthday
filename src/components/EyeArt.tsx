import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { config } from "../config";

type Dot = { x: number; y: number; r: number; c: number };
const W = 800;
const INK = ["#171110", "#4a2e23", "#996650"];

/** Variable-radius Poisson-disc stippling driven by luminance and edges. */
function stipple(data: Uint8ClampedArray, h: number): Dot[] {
  const lum = new Float32Array(W * h);
  for (let i = 0; i < lum.length; i++) lum[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  const sorted = Float32Array.from(lum).sort();
  const lo = sorted[Math.floor(lum.length * 0.02)], hi = sorted[Math.floor(lum.length * 0.98)];
  const at = (x: number, y: number) => lum[Math.max(0, Math.min(h - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
  const CELL = 10, cols = Math.ceil(W / CELL);
  const grid: Dot[][] = Array.from({ length: cols * Math.ceil(h / CELL) }, () => []);
  const dots: Dot[] = [];
  for (let n = 0; n < W * h; n++) {
    const x = Math.random() * W, y = Math.random() * h, px = x | 0, py = y | 0;
    const v = at(px, py);
    const around = (at(px - 14, py) + at(px + 14, py) + at(px, py - 14) + at(px, py + 14)) / 4;
    // Darkness, boosted where a pixel is darker than its neighbours (lashes, lids, brows)
    const d = Math.max(0, Math.min(1, Math.max(0, 1 - (v - lo) / (hi - lo || 1)) ** 1.5 + Math.max(0, around - v) / 70));
    if (d < 0.08 && Math.random() > 0.03) continue;
    const gap = 2 + 7 * Math.pow(1 - d, 1.7);
    const cx = (x / CELL) | 0, cy = (y / CELL) | 0;
    let free = true;
    for (let j = cy - 1; j <= cy + 1 && free; j++)
      for (let i = Math.max(0, cx - 1); i <= Math.min(cols - 1, cx + 1) && free; i++)
        free = !(grid[j * cols + i] ?? []).some((o) => (o.x - x) ** 2 + (o.y - y) ** 2 < gap * gap);
    if (!free) continue;
    const dot = { x, y, r: 0.5 + d * 1.15 + Math.random() * 0.35, c: d > 0.68 ? 0 : d > 0.38 ? 1 : 2 };
    grid[cy * cols + cx].push(dot);
    dots.push(dot);
  }
  return dots;
}

export default function EyeArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: -999, y: -999 });
  const [art, setArt] = useState<{ dots: Dot[]; h: number }>();
  const [failed, setFailed] = useState(false);
  const seen = useInView(box, { once: true, amount: 0.5 });
  const still = useReducedMotion();

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = config.eyes.crop;
      const sw = img.width * c.w, sh = img.height * c.h, h = Math.round((W * sh) / sw);
      const target = document.createElement("canvas");
      target.width = W; target.height = h;
      const ctx = target.getContext("2d", { willReadFrequently: true })!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, img.width * c.x, img.height * c.y, sw, sh, 0, 0, W, h);
      setArt({ dots: stipple(ctx.getImageData(0, 0, W, h).data, h), h });
    };
    img.onerror = () => setFailed(true);
    img.src = config.eyes.photo;
  }, []);

  useEffect(() => {
    if (!art) return;
    const el = canvas.current!;
    el.width = W * 2; el.height = art.h * 2;
    const ctx = el.getContext("2d")!;
    ctx.scale(2, 2);
    let frame = 0, start = 0;
    const draw = (t: number) => {
      start ||= t;
      const share = still ? 1 : seen ? Math.min(1, 0.03 + ((t - start) / 4500) ** 1.6) : 0.03;
      const count = Math.floor(art.dots.length * share);
      ctx.clearRect(0, 0, W, art.h);
      INK.forEach((ink, c) => {
        ctx.fillStyle = ink;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const d = art.dots[i];
          if (d.c !== c) continue;
          let { x, y } = d;
          const dx = x - pointer.current.x, dy = y - pointer.current.y, q = Math.hypot(dx, dy);
          if (!still && q < 60 && q > 0) { const push = (1 - q / 60) * 6; x += (dx / q) * push; y += (dy / q) * push; }
          ctx.moveTo(x + d.r, y);
          ctx.arc(x, y, d.r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [art, seen, still]);

  return (
    <section className="mx-auto max-w-5xl px-5 py-32 text-center">
      <h2 className="font-serif text-4xl md:text-6xl">{config.eyes.title}</h2>
      <p className="mt-3 font-serif text-xl italic text-brown">{config.eyes.sub}</p>
      <div ref={box} className="paper relative mt-12 p-3 md:p-10">
        {failed && <p className="py-16">Add your photo at public{config.eyes.photo}</p>}
        <div className={failed ? "hidden" : "relative"}>
          <canvas ref={canvas} role="img" aria-label="Dot artwork of her eyes" className={`block h-auto w-full`}
            onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const s = W / r.width; pointer.current = { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s }; }}
            onPointerLeave={() => (pointer.current = { x: -999, y: -999 })} />
        </div>
      </div>
    </section>
  );
}
