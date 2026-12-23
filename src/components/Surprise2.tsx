import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { config } from "../config";

const t = config.surprise;
const INK = ["#ffffff", "#d8d8d8", "#999999"];

function DotVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    const v = video.current!, out = canvas.current!;
    const ctx = out.getContext("2d")!;
    const small = document.createElement("canvas");
    const sctx = small.getContext("2d", { willReadFrequently: true })!;
    let frame = 0, last = 0, start = 0;
    v.muted = true;
    v.play().catch(() => {});
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 33 || v.readyState < 2) return;
      last = now;
      start ||= now;
      // Same progressive reveal as the eye artwork
      const share = still ? 1 : Math.min(1, 0.03 + ((now - start) / 4500) ** 1.6);
      const w = v.videoWidth > v.videoHeight ? 220 : 135;
      const h = Math.round((w * v.videoHeight) / v.videoWidth);
      if (small.width !== w || small.height !== h) {
        small.width = w; small.height = h;
        out.width = w * 6; out.height = h * 6;
      }
      sctx.drawImage(v, 0, 0, w, h);
      const px = sctx.getImageData(0, 0, w, h).data;
      ctx.clearRect(0, 0, out.width, out.height);
      const paths = INK.map(() => new Path2D());
      for (let i = 0; i < w * h; i++) {
        const d = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
        // White dots on black: brighter pixels get bigger dots
        const seed = Math.abs(Math.sin(i * 43.758) * 1000) % 1;
        if (d < 0.08 || seed > share) continue;
        // Fixed scatter per cell breaks up the grid; the slow wobble keeps dots alive
        const drift = still ? 0 : Math.sin(now / 400 + i) * 0.7;
        const x = (i % w) * 6 + 3 + Math.sin(i * 12.9898) * 2 + drift;
        const y = Math.floor(i / w) * 6 + 3 + Math.sin(i * 78.233) * 2;
        const r = 0.5 + d * 3;
        const p = paths[d > 0.68 ? 0 : d > 0.38 ? 1 : 2];
        p.moveTo(x + r, y);
        p.arc(x, y, r, 0, Math.PI * 2);
      }
      paths.forEach((p, c) => { ctx.fillStyle = INK[c]; ctx.fill(p); });
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [still]);

  return (
    <>
      {failed && <p>Add your video at public{t.video}</p>}
      <video ref={video} src={t.video} autoPlay muted loop playsInline onError={() => setFailed(true)} className="pointer-events-none absolute h-px w-px opacity-0" />
      <canvas ref={canvas} role="img" aria-label="A moving dot artwork" className="h-auto max-h-[92svh] w-auto max-w-full" />
    </>
  );
}

export default function Surprise() {
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [wrong, setWrong] = useState(false);
  const music = useRef<HTMLAudioElement>(null);
  const unlock = () => {
    if (code !== t.passcode) { setWrong(true); setCode(""); return; }
    music.current?.play().catch(() => {});
    setOpen(true);
  };
  return (
    <main className={`grid min-h-svh place-items-center px-4 py-6 text-center ${open ? "relative z-[55] bg-black text-white" : ""}`}>
      <audio ref={music} src={t.music} loop preload="auto" />
      {open ? <DotVideo /> : (
        <div>
          <h1 className="mb-8 font-serif text-4xl">{t.prompt}</h1>
          <input type="password" inputMode="numeric" maxLength={8} value={code} placeholder={t.hint} aria-label="Passcode"
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setWrong(false); }}
            onKeyDown={(e) => e.key === "Enter" && unlock()}
            className="paper mx-auto block w-64 p-4 text-center text-2xl tracking-widest" />
          <p role="alert" className="h-10 pt-2 font-hand text-2xl text-brown">{wrong && t.wrong}</p>
          <button className="btn" onClick={unlock}>Unlock</button>
        </div>
      )}
    </main>
  );
}
