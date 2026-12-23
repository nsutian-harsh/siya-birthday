import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Chrome } from "./components/Extras";
import Surprise from "./components/Surprise2";
import EyeArt from "./components/EyeArt";
import { Dimensions, Finale, Hero, Letter, Moments, Opening } from "./components/Sections";

export default function App() {
  const [open, setOpen] = useState(false);
  const [surprise, setSurprise] = useState(false);
  const goSurprise = () => { document.querySelector<HTMLAudioElement>("#bgm")?.pause(); window.scrollTo({ top: 0, behavior: "instant" }); setSurprise(true); };
  if (surprise) return <Surprise />;
  const replay = () => { window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => setOpen(false), 900); };
  return (
    <MotionConfig reducedMotion="user">
      <Chrome />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
        {!open ? <Opening key="opening" onOpen={() => { document.querySelector<HTMLAudioElement>("#bgm")?.play().catch(() => {}); setOpen(true); }} /> : (
          <motion.main key="story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Hero /><EyeArt /><Moments /><Dimensions /><Letter /><Finale onReplay={replay} onSurprise={goSurprise} />
          </motion.main>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
