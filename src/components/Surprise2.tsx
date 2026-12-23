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
      const share = still ? 1 : Math.min(1, 0.03 + ((now - start) / 3000) ** 1.6);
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
      <video ref={video} onPlaying={(e) => { e.currentTarget.playbackRate = 0.75; console.log("video speed", e.currentTarget.playbackRate); }} src={t.video} autoPlay muted loop playsInline onError={() => setFailed(true)} className="pointer-events-none absolute h-px w-px opacity-0" />
      <canvas ref={canvas} role="img" aria-label="A moving dot artwork" className="h-auto max-h-[92svh] w-auto max-w-full" />
    </>
  );
}

export default function Surprise() {
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [wrong, setWrong] = useState(false);
  const music = useRef<HTMLAudioElement>(null);
  // A new random order of DDMMYYYY on every visit
  const [pattern] = useState(() => {
    const p = [..."DDMMYYYY"];
    do {
      for (let i = p.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
      }
    } while (p.join("") === "DDMMYYYY");
    return p.join("");
  });
  // The first D takes the first day digit, the second D the next one; same for M and Y
  const expected = () => {
    const digits: Record<string, string[]> = { D: [...t.passcode.slice(0, 2)], M: [...t.passcode.slice(2, 4)], Y: [...t.passcode.slice(4)] };
    return [...pattern].map((letter) => digits[letter].shift()).join("");
  };
  // Keypad order is reshuffled on every visit
  const [keys] = useState(() => {
    const k = [..."1234567890"];
    for (let i = k.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [k[i], k[j]] = [k[j], k[i]];
    }
    return k;
  });
  const press = (n: string) => { setCode((c) => (c + n).slice(0, 8)); setWrong(false); };
  const unlock = () => {
    if (code !== expected()) { setWrong(true); setCode(""); return; }
    music.current?.play().catch(() => {});
    setOpen(true);
  };
  // Physical keyboard: digits, Backspace and Enter
  useEffect(() => {
    if (open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") setCode((c) => c.slice(0, -1));
      else if (e.key === "Enter") { e.preventDefault(); unlock(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  return (
    <main className={`grid min-h-svh place-items-center px-4 py-6 text-center ${open ? "relative z-[55] bg-black text-white" : ""}`}>
      <audio ref={music} src={t.music} loop preload="auto" />
      {open ? <DotVideo /> : (
        <div>
          <h1 className="mb-8 font-serif text-4xl">{t.prompt}</h1>
          <p aria-label={`Order ${pattern}, ${code.length} of 8 digits entered`} className="paper mx-auto grid h-16 w-64 grid-cols-8 items-center px-4 font-mono text-2xl text-brown">
            {[...pattern].map((letter, i) => <span key={i} aria-hidden className="text-center">{i < code.length ? "●" : letter}</span>)}
          </p>
          <p role="alert" className="h-10 pt-2 font-hand text-2xl text-brown">{wrong && t.wrong}</p>
          <div className="mx-auto mb-6 grid w-64 grid-cols-3 gap-3">
            {keys.slice(0, 9).map((n) => <button key={n} className="paper cursor-pointer rounded-full py-3 text-2xl active:scale-95" onClick={() => press(n)}>{n}</button>)}
            <button className="cursor-pointer text-sm text-brown" onClick={() => setCode("")}>Clear</button>
            <button className="paper cursor-pointer rounded-full py-3 text-2xl active:scale-95" onClick={() => press(keys[9])}>{keys[9]}</button>
            <button aria-label="Delete last digit" className="cursor-pointer text-2xl text-brown" onClick={() => setCode((c) => c.slice(0, -1))}>⌫</button>
          </div>
          <button className="btn" onClick={unlock}>Unlock</button>
        </div>
      )}
    </main>
  );
}
