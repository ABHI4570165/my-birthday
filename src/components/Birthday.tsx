"use client";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import Atmosphere, { type Effect } from "./Atmosphere";
import { Heart3D, HeartBursts, HeartRing } from "./Hearts3D";

const NAME = "Pallavi";
const SONG = "/music/song.mp3";
/** the recording ends in silence after about 131 s, so the loop turns round here */
const LOOP_END = 131.4;

const photo = (n: number) => `/photos/${String(n).padStart(2, "0")}.jpg`;
/** every photo, in public/photos (01.jpg … 16.jpg) */
const ALL = Array.from({ length: 16 }, (_, i) => photo(i + 1));
const COVER = 1;
/** pinned story: one photo per screen of scrolling, cross-fading and slowly zooming */
const STORY = [4, 6, 8, 10, 11, 12];
/** sideways strip */
const STRIP = [2, 5, 3];
/** parallax wall */
const WALL = [7, 9, 14, 13, 15, 16];

/** the birthday message: the words exactly as written, one sentence per line, emojis added after each */
const HEADING = "ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು";
const LETTER: [string, string][] = [
  ["ನೀನು ನನ್ನ Life ಗೆ ಬಂದಾಗಿನಿಂದ ತುಂಬಾ Changes ಕಾಣಿಸಿದೆ ನನ್ನಲ್ಲಿ.", "🌸"],
  ["ನೀನ್ ನನ್ ಜೀವನ್ದಲ್ ಬಂದಿರೋದೇ ಅದೊಂದು ಅದೃಷ್ಟ.", "🍀💫"],
  ["But unfortunately, ಏನೇನೋ ಆಗಿದೆ. Let it be.", "🤍"],
  ["ನನ್ Family ಕಡೆಯಿಂದ, ನನ್ ಕಡೆಯಿಂದ ನಿನಗೆ ತುಂಬಾ ನೋವಾಗಿರುತ್ತೆ.", "🥺"],
  ["ಆ ನೋವೆಲ್ಲನೂ ಮುಂದೆ ಒಂದಿನ ಏನು ಇಲ್ಲ ಅನ್ನೋತರ ಮಾಡ್ತೀನಿ ಅನ್ನೋ ಅಂತ ಭರವಸೆ ಕೊಡ್ತೀನಿ.", "🤞❤️"],
  ["ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ನಿನ್ ಕೈನಾ ಬಿಡದಿಲ್ಲ.", "🤝💞"],
  ["Life long ಯಾವಾಗಲೂ ನನ್ನ ಪ್ರೀತಿ ನಿನ್ಗೆ ಸದಾ ಇರುತ್ತೆ.", "♾️❤️"],
];
const CLOSING: [string, string][] = [
  ["Once again, many more happy returns of the day.", "🎂🎉"],
  ["Love you so much, Bangara.", "😘💖"],
];

type SceneId = "opening" | "story" | "strip" | "wall" | "letter" | "finale";
/** the background light and the floating particles of each scene */
const SCENES: { id: SceneId; effects: Partial<Record<Effect, number>>; tint: string }[] = [
  { id: "opening", effects: { gold: 34, hearts: 18, petals: 10 }, tint: "radial-gradient(120% 90% at 70% 20%, rgba(91,11,31,.45), rgba(13,7,16,.9) 70%)" },
  { id: "story", effects: { bokeh: 14, gold: 14, hearts: 10 }, tint: "radial-gradient(100% 80% at 30% 30%, rgba(64,14,46,.6), rgba(13,7,16,.92) 75%)" },
  { id: "strip", effects: { petals: 16, gold: 12, hearts: 10 }, tint: "linear-gradient(180deg, rgba(10,58,60,.55), rgba(8,18,24,.92))" },
  { id: "wall", effects: { stars: 40, bokeh: 10, hearts: 14 }, tint: "linear-gradient(160deg, rgba(30,22,70,.6), rgba(10,8,22,.92))" },
  { id: "letter", effects: { hearts: 26, petals: 10, gold: 18 }, tint: "radial-gradient(100% 90% at 60% 40%, rgba(120,24,52,.55), rgba(24,10,22,.9) 75%)" },
  { id: "finale", effects: { fireworks: 1, hearts: 24, petals: 14, gold: 24, stars: 30 }, tint: "radial-gradient(110% 90% at 50% 10%, rgba(126,74,12,.5), rgba(18,6,14,.9) 70%)" },
];

function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}
const useIsMobile = () => useMedia("(max-width: 767px)");
const useCalm = () => useMedia("(prefers-reduced-motion: reduce)");

/** opens the full-screen viewer at a photo number */
const Viewer = createContext<(n: number) => void>(() => {});

/** a framed photo that tilts gently under the mouse and opens full screen when tapped */
function Photo({ n, className = "", imgClass = "" }: { n: number; className?: string; imgClass?: string }) {
  const open = useContext(Viewer);
  const card = useRef<HTMLButtonElement>(null);
  const calm = useCalm();
  const tilt = (e: React.PointerEvent) => {
    if (calm || e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateZ(12px)`;
  };
  return (
    <button
      ref={card}
      type="button"
      onClick={() => open(n)}
      onPointerMove={tilt}
      onPointerLeave={() => card.current && (card.current.style.transform = "")}
      className={`frame block transition-transform duration-300 ease-out ${className}`}
      aria-label={`Open photo ${n}`}
    >
      <img src={photo(n)} alt={NAME} loading="lazy" draggable={false} className={imgClass} />
    </button>
  );
}

/* ---------- 1. opening ---------- */
function Opening({ onBegin }: { onBegin: () => void }) {
  const mobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  return (
    <section ref={ref} id="opening" className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center">
      <motion.div style={{ y, opacity: fade }} className="flex flex-col items-center">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.6, ease: "easeOut" }}>
          <div className="float-slow relative">
            <Photo n={COVER} className="w-52 !rounded-t-full sm:w-64" imgClass="aspect-[3/4] object-cover object-top !rounded-t-full" />
            <HeartRing count={mobile ? 9 : 12} radius={mobile ? 150 : 200} />
          </div>
        </motion.div>
        <motion.p initial={{ opacity: 0, letterSpacing: "0.8em" }} animate={{ opacity: 1, letterSpacing: "0.45em" }} transition={{ delay: 0.8, duration: 1.6 }}
          className="mt-10 text-sm uppercase text-gold-light/80">
          Happy Birthday
        </motion.p>
        <motion.h1 initial={{ opacity: 0, scale: 0.92, filter: "blur(8px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ delay: 1.3, duration: 1.6 }}
          className="font-script text-7xl leading-tight text-gold sm:text-8xl md:text-9xl" style={{ textShadow: "0 0 40px rgba(230,194,122,0.3)" }}>
          {NAME}
        </motion.h1>
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 1 }} onClick={onBegin}
          className="mt-10 rounded-full border border-gold/50 px-7 py-2.5 text-lg italic text-gold-light transition hover:bg-gold/10">
          ♪ Tap to begin
        </motion.button>
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4 }} style={{ opacity: fade }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gold-light/50" aria-hidden>
        <div className="scroll-hint" />
      </motion.div>
    </section>
  );
}

/* ---------- 2. pinned story: photos cross-fade and zoom as you scroll ---------- */
function StoryFrame({ n, i, count, progress, calm }: { n: number; i: number; count: number; progress: MotionValue<number>; calm: boolean }) {
  const a = i / count, b = (i + 1) / count, edge = 0.35 / count;
  const opacity = useTransform(progress, i === 0 ? [0, b - edge, b] : i === count - 1 ? [a - edge, a, 1] : [a - edge, a, b - edge, b], i === 0 ? [1, 1, 0] : i === count - 1 ? [0, 1, 1] : [0, 1, 1, 0]);
  const scale = useTransform(progress, [a - edge, b], calm ? [1, 1] : [1.14, 1]);
  const drift = useTransform(progress, [a - edge, b], calm ? [0, 0] : [i % 2 ? -30 : 30, 0]);
  const turn = useTransform(progress, [a - edge, a + edge, b - edge, b], calm ? [0, 0, 0, 0] : [i % 2 ? -35 : 35, 0, 0, i % 2 ? 25 : -25]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0 flex items-center justify-center">
      {/* the same photo, blurred, fills the screen behind it */}
      <motion.img src={photo(n)} alt="" aria-hidden style={{ scale }} className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
      <motion.div style={{ scale, x: drift, rotateY: turn, transformPerspective: 1100 }}>
        <Photo n={n} className="mx-auto" imgClass="max-h-[76svh] !w-auto max-w-[86vw]" />
      </motion.div>
    </motion.div>
  );
}

function Story({ calm }: { calm: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [current, setCurrent] = useState(0);
  useEffect(() => scrollYProgress.on("change", (v) => setCurrent(Math.min(STORY.length - 1, Math.floor(v * STORY.length)))), [scrollYProgress]);
  return (
    <section ref={ref} id="story" className="relative" style={{ height: `${STORY.length * 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {STORY.map((n, i) => <StoryFrame key={n} n={n} i={i} count={STORY.length} progress={scrollYProgress} calm={calm} />)}
        <div className="absolute right-4 top-1/2 flex -translate-y-1/2 flex-col gap-3 md:right-8" aria-hidden>
          {STORY.map((n, i) => (
            <span key={n} className={`block h-2 w-2 rounded-full transition-all duration-500 ${i === current ? "scale-125 bg-gold" : "bg-gold-light/25"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StripItem({ n, i, progress }: { n: number; i: number; progress: MotionValue<number> }) {
  const mid = (i + 0.5) / STRIP.length;
  const rotateY = useTransform(progress, [mid - 0.45, mid, mid + 0.45], [38, 0, -38]);
  const z = useTransform(progress, [mid - 0.45, mid, mid + 0.45], [-120, 40, -120]);
  return (
    <motion.div style={{ rotateY, z, transformPerspective: 1200 }} className={`shrink-0 ${i % 2 ? "md:translate-y-10" : "md:-translate-y-6"}`}>
      <Photo n={n} imgClass="h-[62svh] !w-auto md:h-[72svh]" />
    </motion.div>
  );
}

/* ---------- 3. sideways strip: scrolling down moves the photos across ---------- */
function Strip() {
  const ref = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);
  useLayoutEffect(() => {
    const measure = () => row.current && setDistance(Math.max(0, row.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    const imgs = Array.from(row.current?.querySelectorAll("img") ?? []);
    imgs.forEach((img) => img.addEventListener("load", measure));
    return () => { window.removeEventListener("resize", measure); imgs.forEach((img) => img.removeEventListener("load", measure)); };
  }, []);
  return (
    <section ref={ref} id="strip" className="relative h-[300svh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <motion.div ref={row} style={{ x }} className="flex items-center gap-8 px-[8vw] md:gap-16 md:px-[12vw]">
          <motion.span initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 1.2 }}
            className="shrink-0 font-script text-6xl text-gold md:text-8xl" aria-hidden>♥</motion.span>
          {STRIP.map((n, i) => <StripItem key={n} n={n} i={i} progress={scrollYProgress} />)}
          <span className="w-[4vw] shrink-0" />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- 4. parallax wall: columns drift at different speeds ---------- */
function Wall({ calm, mobile }: { calm: boolean; mobile: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const fast = useTransform(scrollYProgress, [0, 1], [130, -130]);
  const n = mobile ? 2 : 3;
  const cols = Array.from({ length: n }, (_, c) => WALL.filter((_, i) => i % n === c));
  return (
    <section id="wall" className="relative min-h-[100svh] px-4 py-28 md:px-12">
      <div ref={ref} className={`mx-auto grid max-w-5xl items-start gap-4 md:gap-10 ${n === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {cols.map((list, k) => (
          <motion.div key={k} style={{ y: calm ? 0 : k % 2 ? fast : slow }} className={`space-y-4 md:space-y-10 ${k % 2 ? "mt-16 md:mt-28" : ""}`}>
            {list.map((p, j) => (
              <motion.div key={p} initial={{ opacity: 0, rotateX: 70, rotateZ: k % 2 ? 6 : -6, y: 60 }} whileInView={{ opacity: 1, rotateX: 0, rotateZ: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }} style={{ transformPerspective: 900, transformOrigin: "50% 100%" }}
                transition={{ duration: 1.2, delay: j * 0.12, ease: [0.2, 0.7, 0.2, 1] }}>
                <Photo n={p} className="w-full" />
              </motion.div>
            ))}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 5. the message: each line rises in as you scroll to it ---------- */
function Line({ text, emoji, className = "" }: { text: string; emoji: string; className?: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
      className={className}
    >
      {text}{" "}
      <motion.span
        initial={{ opacity: 0, scale: 0.4 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ delay: 0.6, type: "spring", bounce: 0.5 }}
        className="inline-block whitespace-nowrap"
      >
        {emoji}
      </motion.span>
    </motion.p>
  );
}

function Letter() {
  return (
    <section id="letter" className="relative flex min-h-[100svh] items-center justify-center px-4 py-28">
      <motion.div
        initial={{ opacity: 0, y: 60, rotateX: 25 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        style={{ transformPerspective: 1200 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="letter-card w-full max-w-2xl rounded-3xl px-6 py-12 text-center sm:px-12"
      >
        <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", bounce: 0.5, delay: 0.3 }}
          className="mb-6">
          <Heart3D size={86} />
        </motion.div>
        <h2 className="font-kannada text-3xl font-semibold leading-snug text-gold sm:text-4xl" style={{ textShadow: "0 0 30px rgba(230,194,122,0.3)" }}>
          {HEADING} <span className="whitespace-nowrap">🎂🌹</span>
        </h2>
        <p className="mt-1 font-script text-3xl text-blush sm:text-4xl">{NAME}</p>
        <span className="mx-auto mt-6 block h-px w-28 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <div className="mt-8 space-y-5 font-kannada text-[1.05rem] leading-[1.9] text-cream/90 sm:text-lg">
          {LETTER.map(([text, emoji]) => <Line key={text} text={text} emoji={emoji} />)}
        </div>
        <span className="mx-auto mt-10 block h-px w-28 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <div className="mt-8 space-y-2">
          {CLOSING.map(([text, emoji], i) => (
            <Line key={text} text={text} emoji={emoji} className={i ? "font-script text-4xl text-gold sm:text-5xl" : "text-xl italic text-gold-light sm:text-2xl"} />
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- 6. finale: the portrait grows to fill the screen, then her name ---------- */
function Finale({ calm }: { calm: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.6], calm ? [1, 1] : [0.55, 1]);
  const radius = useTransform(scrollYProgress, [0, 0.6], ["999px", "18px"]);
  const words = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const rise = useTransform(scrollYProgress, [0.55, 0.8], [40, 0]);
  return (
    <section ref={ref} id="finale" className="relative h-[250svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-6">
        <motion.div style={{ scale }} className="frame !rounded-[22px]">
          <motion.img src={photo(COVER)} alt={NAME} style={{ borderRadius: radius }} className="max-h-[62svh] !w-auto max-w-[80vw] object-cover" />
        </motion.div>
        <motion.div style={{ opacity: words, y: rise }} className="mt-6 text-center">
          <Heart3D size={70} className="mb-3" />
          <p className="font-script text-5xl text-gold sm:text-6xl md:text-7xl" style={{ textShadow: "0 0 40px rgba(230,194,122,0.3)" }}>
            Happy Birthday, {NAME}
          </p>
          <p className="mt-2 text-2xl tracking-[0.4em] text-blush" aria-hidden>♥ ❤ ♥</p>
        </motion.div>
      </div>
    </section>
  );
}

export default function Birthday() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState<SceneId>("opening");
  const mobile = useIsMobile();
  const calm = useCalm();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

  // the song
  useEffect(() => {
    const a = new Audio(SONG);
    a.loop = true;
    a.volume = 0.6;
    a.preload = "auto";
    const turn = () => { if (a.currentTime > LOOP_END) a.currentTime = 0; };
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    a.addEventListener("timeupdate", turn);
    a.addEventListener("play", on);
    a.addEventListener("pause", off);
    audio.current = a;
    // browsers allow sound only after a tap, so the first tap anywhere starts it
    const first = () => { if (a.paused && !a.dataset.stopped) a.play().catch(() => {}); };
    window.addEventListener("pointerup", first, { once: true });
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", turn);
      a.removeEventListener("play", on);
      a.removeEventListener("pause", off);
      window.removeEventListener("pointerup", first);
    };
  }, []);

  // which scene is in the middle of the screen decides the light and the particles
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as SceneId)),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    SCENES.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const play = () => { const a = audio.current; if (!a) return; delete a.dataset.stopped; a.play().catch(() => {}); };
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) play();
    else { a.dataset.stopped = "1"; a.pause(); }
  };
  const begin = () => {
    play(); // inside the tap, as browsers require for sound
    document.getElementById("story")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  const step = useCallback((by: number) => setOpen((i) => (i === null ? i : ((i - 1 + by + ALL.length) % ALL.length) + 1)), []);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open, step]);

  const scene = SCENES.find((s) => s.id === active)!;
  return (
    <MotionConfig reducedMotion="user">
      <Viewer.Provider value={setOpen}>
        {/* background light: one layer per scene, cross-fading */}
        <div className="pointer-events-none fixed inset-0 -z-20" aria-hidden>
          {SCENES.map((s) => (
            <div key={s.id} className="absolute inset-0 transition-opacity duration-[1400ms]" style={{ background: s.tint, opacity: s.id === active ? 1 : 0 }} />
          ))}
        </div>
        <div className="pointer-events-none fixed inset-0 -z-10">
          <Atmosphere effects={scene.effects} density={mobile ? 0.5 : 1} calm={calm} paused={open !== null} />
        </div>

        <HeartBursts />
        <motion.div className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-blush via-gold to-gold-light" style={{ scaleX: bar }} />

        <main className="overflow-x-clip">
          <Opening onBegin={begin} />
          <Story calm={calm} />
          <Strip />
          <Wall calm={calm} mobile={mobile} />
          <Letter />
          <Finale calm={calm} />
          <div className="flex justify-center pb-16">
            <button onClick={() => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" })}
              className="text-sm uppercase tracking-[0.3em] text-gold-light/60 transition hover:text-gold-light">
              Back to the start
            </button>
          </div>
        </main>

        {/* song on / off */}
        <button onClick={toggle} aria-label={playing ? "Pause the song" : "Play the song"}
          className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-black/40 text-gold-light backdrop-blur transition hover:bg-gold/10">
          {playing ? (
            <span className="flex h-4 items-end gap-[3px]" aria-hidden>
              {[0, 1, 2].map((b) => (
                <motion.span key={b} className="w-[3px] rounded bg-gold-light" animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }} transition={{ duration: 1.4, repeat: Infinity, delay: b * 0.25 }} />
              ))}
            </span>
          ) : <span aria-hidden>♪</span>}
        </button>

        {/* full-screen photo */}
        <AnimatePresence>
          {open !== null && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
              <motion.img key={open} src={photo(open)} alt={NAME} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
                className="max-h-[88svh] max-w-full rounded-lg object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
              <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 p-4 text-4xl text-gold-light/70 hover:text-gold-light sm:left-6">‹</button>
              <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 p-4 text-4xl text-gold-light/70 hover:text-gold-light sm:right-6">›</button>
              <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 p-2 text-2xl text-gold-light/70 hover:text-gold-light">✕</button>
            </motion.div>
          )}
        </AnimatePresence>
      </Viewer.Provider>
    </MotionConfig>
  );
}
