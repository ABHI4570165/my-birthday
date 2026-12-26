"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const PATH = "M16 29C6 21 1 15.5 1 9.5 1 4.8 4.6 1 9 1c2.8 0 5.3 1.5 7 3.8C17.7 2.5 20.2 1 23 1c4.4 0 8 3.8 8 8.5 0 6-5 11.5-15 19.5z";

/** A solid heart that turns in 3D: thin layers stacked in depth give it real thickness. */
export function Heart3D({ size = 96, className = "" }: { size?: number; className?: string }) {
  const layers = 10;
  return (
    <div className={`heart3d-stage ${className}`} style={{ width: size, height: size * 0.94 }} aria-hidden>
      <div className="heart3d-spin">
        {Array.from({ length: layers }, (_, i) => {
          const front = i === layers - 1, back = i === 0;
          const shade = 40 + Math.round((i / (layers - 1)) * 22); // darker inside, bright on the faces
          return (
            <svg key={i} viewBox="0 0 32 30" className="heart3d-layer" style={{ transform: `translateZ(${(i - layers / 2) * (size / 70)}px)` }}>
              <defs>
                <linearGradient id={`hg${i}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor={front || back ? "#ff7a8a" : `hsl(350 80% ${shade}%)`} />
                  <stop offset="1" stopColor={front || back ? "#b0102e" : `hsl(345 85% ${shade - 18}%)`} />
                </linearGradient>
              </defs>
              <path d={PATH} fill={`url(#hg${i})`} />
              {front && <ellipse cx="10" cy="8" rx="4" ry="2.4" fill="rgba(255,255,255,.45)" transform="rotate(-30 10 8)" />}
            </svg>
          );
        })}
      </div>
    </div>
  );
}

/** Hearts orbiting in a tilted 3D ring (around the portrait, for example). */
export function HeartRing({ count = 10, radius = 190, className = "" }: { count?: number; radius?: number; className?: string }) {
  return (
    <div className={`heart-ring-stage pointer-events-none ${className}`} aria-hidden>
      <div className="heart-ring">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="heart-ring-item" style={{ transform: `rotateY(${(360 / count) * i}deg) translateZ(${radius}px)` }}>
            <svg viewBox="0 0 32 30" width={i % 3 === 0 ? 26 : 18}>
              <path d={PATH} fill={i % 2 ? "#ff5a6e" : "#e6c27a"} />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

type Burst = { id: number; x: number; y: number };

/** Every tap or click on the page sends out a small burst of hearts from that spot. */
export function HeartBursts() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const next = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tap = (e: PointerEvent) => {
      const id = next.current++;
      setBursts((b) => [...b.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1400);
    };
    window.addEventListener("pointerdown", tap);
    return () => window.removeEventListener("pointerdown", tap);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden>
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
            {Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2 + (b.id % 3) * 0.3;
              const d = 50 + (i % 3) * 22;
              return (
                <motion.svg
                  key={i}
                  viewBox="0 0 32 30"
                  width={i % 2 ? 14 : 20}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, opacity: 0, rotate: (i % 2 ? 1 : -1) * 40 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                >
                  <path d={PATH} fill={["#ff5a6e", "#e6c27a", "#f4c9cf"][i % 3]} />
                </motion.svg>
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
