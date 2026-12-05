"use client";

import { useEffect, useState } from "react";
import { INTRO_SEEN_KEY } from "@/lib/intro";

const WORDS = ["Design", "Build", "Ship", "Prakash"];
// When each word appears (ms); the name stays a little longer
const AT = [0, 300, 600, 900];
const HIDE_WORDS = 1420;
const OPEN = 1540; // the halves start sliding apart
const DONE = OPEN + 900;

// Returning visitors: a 3×3 grid of squares blinks once, then the screen fades
const QUICK_OPEN = 750;
const QUICK_DONE = QUICK_OPEN + 350;

// Page loader. First visit: words flash in the middle (Design. Build. Ship. Prakash.), then the
// screen splits along a red line and the two halves slide apart to reveal the page. Later
// visits only get the quick square blink. The hero signature is timed to start drawing as the
// loader clears (.signature in globals.css). Skipped for visitors who prefer reduced motion.
export default function Loader() {
  const [word, setWord] = useState(0);
  const [wordsHidden, setWordsHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const seen = document.documentElement.classList.contains("intro-seen");
    const timers = seen
      ? [setTimeout(() => setOpen(true), QUICK_OPEN), setTimeout(() => setDone(true), QUICK_DONE)]
      : [
          ...AT.slice(1).map((t, i) => setTimeout(() => setWord(i + 1), t)),
          setTimeout(() => setWordsHidden(true), HIDE_WORDS),
          setTimeout(() => setOpen(true), OPEN),
          setTimeout(() => {
            setDone(true);
            try {
              localStorage.setItem(INTRO_SEEN_KEY, "1");
            } catch {}
          }, DONE),
        ];
    return () => timers.forEach(clearTimeout);
  }, []);

  if (done) return null;

  const half = "absolute inset-x-0 h-[50.5%] bg-background transition-transform duration-[900ms] ease-[cubic-bezier(.77,0,.18,1)]";

  return (
    // motion-reduce:hidden skips the whole loader for visitors who prefer reduced motion
    <div aria-hidden className={`fixed inset-0 z-[100] motion-reduce:hidden ${open ? "pointer-events-none" : ""}`}>
      <div className="loader-full absolute inset-0">
        <div className={`${half} top-0 border-b border-red-500/60 ${open ? "-translate-y-full" : ""}`} />
        <div className={`${half} bottom-0 ${open ? "translate-y-full" : ""}`} />
        <div
          className={`absolute inset-0 flex items-center justify-center font-display text-[clamp(3rem,10vw,7rem)] font-black uppercase leading-none tracking-[-0.04em] transition-opacity duration-200 ${
            wordsHidden ? "opacity-0" : ""
          }`}
        >
          <span key={word} className="inline-block animate-loader-word">
            {WORDS[word]}
            <span className="text-red-500">.</span>
          </span>
        </div>
      </div>

      <div
        className={`loader-quick absolute inset-0 items-center justify-center bg-background transition-opacity duration-300 ${
          open ? "opacity-0" : ""
        }`}
      >
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              // Blinks in a diagonal wave from the top-left; the centre square is red
              style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 60}ms` }}
              className={`size-3.5 animate-loader-blink rounded-[2px] ${i === 4 ? "bg-red-500" : "bg-foreground"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
