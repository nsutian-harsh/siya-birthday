import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { config } from "../config";
import { Photo, Reveal, Sparkles } from "./Extras";

export function Opening({ onOpen }: { onOpen: () => void }) {
  const t = config.opening;
  return (
    <motion.section exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.7 }} className="relative grid min-h-svh place-items-center px-6 text-center">
      <Sparkles />
      <div className="relative">
        <p className="-rotate-3 font-hand text-2xl text-brown">{t.note}</p>
        <h1 className="mx-auto my-6 max-w-3xl font-serif text-5xl uppercase leading-none md:text-7xl">{t.title}</h1>
        <p className="mb-10 text-lg">{t.sub}</p>
        <button className="btn" onClick={onOpen}>{t.button}</button>
      </div>
    </motion.section>
  );
}

export function Hero() {
  const t = config.hero, ref = useRef(null), still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 70]);
  return (
    <section ref={ref} className="mx-auto grid min-h-svh max-w-6xl items-center gap-14 px-6 py-20 md:grid-cols-[1.2fr_1fr]">
      <Reveal>
        <h1 className="font-serif text-5xl uppercase leading-[.95] md:text-7xl">{t.title[0]}<span className="mt-3 block italic text-brown">{t.title[1]}</span></h1>
        <p className="mt-8 max-w-md text-lg leading-relaxed">{t.line}</p>
      </Reveal>
      <motion.div style={{ y }} className="mx-auto w-full max-w-sm">
        <motion.div initial={{ rotate: 6, opacity: 0 }} animate={{ rotate: 2.5, opacity: 1 }} transition={{ delay: 0.3, duration: 1 }}><Photo src={t.photo} note={t.note} /></motion.div>
        <p className="mx-auto mt-5 w-fit -rotate-2 bg-lav/40 px-4 py-2 text-xs uppercase tracking-widest">{t.label}</p>
      </motion.div>
    </section>
  );
}

export function Moments() {
  const layout = ["md:col-span-12 md:px-10 -rotate-1", "md:col-span-6 md:col-start-2 rotate-2", "md:col-span-3 md:col-start-9 md:mt-32 -rotate-3"];
  return (
    <>
    <section aria-label="Three little moments" className="mx-auto grid max-w-6xl gap-16 px-8 py-24 md:grid-cols-12">
      {config.moments.map((m, i) => (
        <Reveal key={m.src} className={layout[i]}>
          <motion.div whileHover={{ rotate: i % 2 ? -2 : 2, scale: 1.025 }}><Photo src={m.src} note={m.caption} /></motion.div>
        </Reveal>
      ))}
    </section>
    <section aria-label="More moments" className="mx-auto max-w-6xl columns-2 gap-6 px-5 pb-24 md:columns-3">
      {config.album.map((m, i) => (
        <Reveal key={m.src} className="mb-8 break-inside-avoid pt-3">
          <motion.div whileHover={{ scale: 1.03, rotate: 0 }} style={{ rotate: i % 2 ? 1.5 : -1.5 }}><Photo src={m.src} note={m.caption} /></motion.div>
        </Reveal>
      ))}
    </section>
    </>
  );
}

export function Dimensions() {
  const tint = ["bg-blush/40 -rotate-2", "bg-[#fffdf8] rotate-1 md:mt-12", "bg-lav/35 rotate-2", "bg-brown/10 -rotate-1 md:mt-12"];
  return (
    <section className="mx-auto max-w-5xl px-6 py-28">
      <h2 className="mb-14 text-center font-serif text-4xl uppercase md:text-6xl">The many dimensions of you</h2>
      <div className="grid gap-8 md:grid-cols-2">
        {config.dimensions.map((d, i) => (
          <Reveal key={d.title}>
            <motion.article whileHover={{ y: -8, rotate: 0 }} className={`rounded-[2rem_.5rem_2.5rem_.7rem] p-8 shadow-lg ${tint[i]}`}>
              <span aria-hidden className="text-5xl text-brown">{d.doodle}</span>
              <h3 className="mt-4 font-serif text-3xl">{d.title}</h3>
              <p className="mt-2 leading-relaxed">{d.text}</p>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Letter() {
  const t = config.letter;
  return (
    <section className="bg-[#efe3cf] px-5 py-28">
      <Reveal className="paper relative mx-auto max-w-2xl px-7 py-14 md:px-16">
        <span className="tape" />
        <h2 className="mb-8 font-serif text-4xl italic md:text-5xl">{t.title}</h2>
        {t.paragraphs.map((p) => <p key={p} className="mb-5 font-serif text-xl leading-relaxed">{p}</p>)}
        <p className="mt-10 font-hand text-2xl text-brown">{t.closing}</p>
        <p className="mt-4 text-right font-hand text-2xl">{t.signature}</p>
      </Reveal>
    </section>
  );
}

export function Finale({ onReplay, onSurprise }: { onReplay: () => void; onSurprise: () => void }) {
  const t = config.finale;
  return (
    <section className="relative grid min-h-svh place-items-center px-6 py-24 text-center">
      <Sparkles count={45} fall />
      <div className="relative max-w-3xl">
        <h2 className="font-serif text-4xl uppercase md:text-6xl">{t.title}</h2>
        <motion.p initial={{ opacity: 0, filter: "blur(8px)" }} whileInView={{ opacity: 1, filter: "blur(0px)" }} viewport={{ once: true }} transition={{ delay: 1, duration: 1.5 }} className="my-10 font-serif text-3xl italic text-brown">{t.reveal}</motion.p>
        <p className="mb-12 font-hand text-6xl">{t.wish}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button className="btn bg-blush" onClick={onSurprise}>{config.surprise.button}</button>
          <button className="btn" onClick={onReplay}>{t.button}</button>
        </div>
      </div>
    </section>
  );
}
