"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** Motion is on only when the inline script in the layout added `js` (scripts work, reduced motion is off). */
export const motionOn = () => document.documentElement.classList.contains("js");

/** Calls `draw` with scroll progress. "through": 0 entering at the bottom, 1 leaving at the top. "pinned": 0..1 while a tall section scrolls past. */
export function useScroll(ref: RefObject<Element | null>, draw: (p: number) => void, mode: "through" | "pinned" = "through") {
  const saved = useRef(draw);
  saved.current = draw;
  // A layout effect is cleaned up in the same step that removes the page, so no late scroll event reaches a missing element
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = mode === "pinned" ? -r.top / (r.height - innerHeight) : (innerHeight - r.top) / (innerHeight + r.height);
      saved.current(Math.min(1, Math.max(0, p)));
    };
    const ask = () => (frame ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, [ref, mode]);
}

/** Like useScroll "pinned", but eases towards the scroll position so wheel steps feel like one movement. */
export function useGlide(ref: RefObject<Element | null>, draw: (p: number) => void) {
  const saved = useRef(draw);
  saved.current = draw;
  const target = useRef(0);
  const at = useRef(-1);
  const frame = useRef(0);
  useScroll(
    ref,
    (p) => {
      target.current = p;
      if (at.current < 0) at.current = p;
      const step = () => {
        const gap = target.current - at.current;
        at.current = Math.abs(gap) < 0.0002 ? target.current : at.current + gap * 0.14;
        saved.current(at.current);
        frame.current = at.current === target.current ? 0 : requestAnimationFrame(step);
      };
      frame.current ||= requestAnimationFrame(step);
    },
    "pinned",
  );
  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );
}

/** Turns on every [data-reveal] element as it scrolls into view. Mounted once in the layout. */
export function Reveals() {
  const path = usePathname();
  useEffect(() => {
    (window as { cbAlive?: boolean }).cbAlive = true;
    if (!motionOn()) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
