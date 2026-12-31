"use client";

import { useEffect, useRef, useState } from "react";
import { Mark, Word } from "@/components/logo";

const ARCHES_DONE = 2150; // ms into the CSS animation, when the person has landed on the last arch
const TRAVEL = 1000;

/** Opening animation. The finished logo then travels into its place in the header. */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!el || getComputedStyle(el).display === "none") return setDone(true);

    const clock = el.querySelector(".cb-all")?.getAnimations()[0]?.currentTime;
    const elapsed = typeof clock === "number" ? clock : ARCHES_DONE;
    root.classList.add("cb-moving");
    let running: Animation[] = [];

    const land = () => {
      el.classList.add("cb-landing");
      const move = (from: string, to: string) => {
        const a = el.querySelector(from)!;
        const start = a.getBoundingClientRect();
        const end = document.querySelector(`.site-header ${to}`)!.getBoundingClientRect();
        return a.animate(
          [
            { transform: "none" },
            { transform: `translate(${end.left - start.left}px, ${end.top - start.top}px) scale(${end.width / start.width})` },
          ],
          { duration: TRAVEL, easing: "cubic-bezier(.7,0,.15,1)", fill: "forwards" },
        );
      };
      const fade = (sel: string, duration: number, delay = 0) =>
        el.querySelector(sel)!.animate([{ opacity: 1 }, { opacity: 0 }], { duration, delay, easing: "ease-in-out", fill: "forwards" });

      root.classList.add("cb-ready");
      running = [move(".cb-mark", ".logo-mark"), move(".cb-word", ".logo-word"), fade("p", 250), fade(".cb-field", 650, 250)];
      Promise.all(running.map((a) => a.finished)).then(finish, () => {});
    };
    const finish = () => {
      root.classList.remove("cb-moving");
      setDone(true);
    };

    const timer = setTimeout(land, Math.max(0, ARCHES_DONE - elapsed));
    return () => {
      clearTimeout(timer);
      running.forEach((a) => a.cancel());
      root.classList.remove("cb-moving");
    };
  }, []);

  if (done) return null;
  return (
    <div className="cb-loader cb-intro" aria-hidden="true" ref={ref}>
      <div className="cb-field" />
      <Mark className="cb-mark" />
      <Word className="cb-word" />
      <p>Finding your way forward</p>
    </div>
  );
}
