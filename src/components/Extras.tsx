import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Music, Pause } from "lucide-react";
import { config } from "../config";

export const Reveal = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8 }}>{children}</motion.div>
);

export function Photo({ src, note }: { src: string; note: string }) {
  const [missing, setMissing] = useState(false);
  return (
    <figure className="paper relative p-3 pb-2">
      <span className="tape" />
      {missing
        ? <div className="grid aspect-[4/5] place-items-center bg-blush/30 p-4 text-center text-sm">Add your photo at public{src}</div>
        : <img src={src} alt={note} onError={() => setMissing(true)} className="block h-auto w-full" />}
      <figcaption className="pt-2 text-center font-hand text-2xl text-brown">{note}</figcaption>
    </figure>
  );
}

export function Sparkles({ count = 18, fall = false }) {
  const still = useReducedMotion();
  const [bits] = useState(() => Array.from({ length: count }, () => ({ x: Math.random() * 98, y: Math.random() * 95, d: 4 + Math.random() * 5 })));
  if (still) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {bits.map((b, i) => (
        <motion.span key={i} className={["absolute text-blush", "absolute text-lav", "absolute text-brown/40"][i % 3]} style={{ left: `${b.x}%`, top: `${b.y}%` }}
          animate={{ y: fall ? [-60, 160] : [0, -18, 0], rotate: fall ? 240 : 0, opacity: [0.1, 1, 0.1] }} transition={{ duration: b.d, repeat: Infinity }}>
          {fall && i % 2 ? "▪" : i % 3 ? "✦" : "·"}
        </motion.span>
      ))}
    </div>
  );
}

export function Chrome() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const audio = useRef<HTMLAudioElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const move = (e: PointerEvent) => { if (ring.current) { ring.current.style.opacity = "1"; ring.current.style.translate = `${e.clientX - 14}px ${e.clientY - 14}px`; } };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  const toggle = () => {
    const a = audio.current!;
    if (playing) a.pause(); else a.play().catch(() => setError(true));
  };
  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-brown" style={{ scaleX }} />
      <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60] h-7 w-7 rounded-full border border-brown opacity-0 transition-[translate] duration-100" />
      <audio id="bgm" ref={audio} src={config.music} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setError(true)} />
      <button onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"} className="paper fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full p-3 text-xs">
        {playing ? <Pause size={18} /> : <Music size={18} />}{error && "Add public/audio/music.mp3"}
      </button>
    </>
  );
}
