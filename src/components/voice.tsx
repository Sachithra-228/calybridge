"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Three rising arches, read as the loudness of a voice. */
const ARCHES = [[0.15, 0.12, 0.4], [0.42, 0.15, 0.66], [0.77, 0.2, 1]];
const BARS = Array.from({ length: 72 }, (_, i) => {
  const x = (i + 0.5) / 72;
  const loud = Math.max(0, ...ARCHES.map(([c, r, h]) => (Math.abs(x - c) < r ? h * Math.sqrt(1 - ((x - c) / r) ** 2) : 0)));
  return Number((0.05 + loud * (0.78 + 0.22 * Math.sin(i * 2.4))).toFixed(3));
});

/** The phone number over a voice line. The bars rise as they come into view, and lean towards the pointer. */
export function Voice() {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const bars = [...el.querySelectorAll<HTMLElement>("i")];
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const at = ((e.clientX - r.left) / r.width) * bars.length;
      bars.forEach((b, i) => b.style.setProperty("--near", Math.exp(-(((i - at) / 5) ** 2)).toFixed(2)));
    };
    const leave = () => bars.forEach((b) => b.style.setProperty("--near", "0"));
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <section className="voice">
      <div className="wrap">
        <h2>Rather say it out loud?</h2>
        <p>Call Sandbox, the people building CalyBridge.</p>
      </div>
      <a ref={ref} href="tel:+94112199899" data-reveal="voice">
        <strong>+94 11 219 9899</strong>
        <span aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ "--h": h, "--i": i } as CSSProperties} />)}</span>
      </a>
    </section>
  );
}
