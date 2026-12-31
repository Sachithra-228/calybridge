"use client";

import { useRef, useState } from "react";
import { useGlide } from "@/components/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const LINES = [
  "Calybrate is how Sandbox helps people understand how they work.",
  "CalyBridge adds the bridge: what to do with that understanding when work changes.",
  "The arches in our logo rise one after another, and the person stands on the last. You move forward one span at a time, and each one holds.",
];
const ARCHES = [
  { d: "M26 208.5V185.5A24 24 0 0 1 74 185.5V208.5", color: "#94b6cc", width: 19 },
  { d: "M74 207V159A32 32 0 0 1 138 159V207", color: "#c8dfdb", width: 22 },
  { d: "M138 205V129A42 42 0 0 1 222 129V205", color: "#f2efe7", width: 26 },
];

/** How the name came about: "brate" drops out of Calybrate, "Bridge" rises in its place, then the logo builds itself. */
export function Name() {
  const section = useRef<HTMLElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const [now, setNow] = useState(0);

  useGlide(section, (p) => {
    if (!word.current || !mark.current) return;
    const t = clamp((p - 0.02) / 0.92) * 3;
    const [oldEnd, newEnd] = [...word.current.querySelectorAll<HTMLElement>("[data-end]")];
    const turn = smooth(clamp((t - 0.75) / 0.7));
    [...oldEnd.children].forEach((c, i) => {
      const k = clamp((t - 0.55 - i * 0.08) / 0.45);
      (c as HTMLElement).style.transform = `translateY(${(k * k * 0.75).toFixed(3)}em) rotate(${(k * (i % 2 ? 50 : -38)).toFixed(1)}deg)`;
      (c as HTMLElement).style.opacity = String(1 - clamp((k - 0.4) / 0.5));
    });
    [...newEnd.children].forEach((c, i) => {
      const k = smooth(clamp((t - 0.95 - i * 0.09) / 0.4));
      (c as HTMLElement).style.transform = `translateY(${((1 - k) * 0.5).toFixed(3)}em)`;
      (c as HTMLElement).style.opacity = String(clamp(k * 1.6));
    });
    oldEnd.parentElement!.style.width = `${(oldEnd.offsetWidth + (newEnd.offsetWidth - oldEnd.offsetWidth) * turn).toFixed(1)}px`;

    const lift = smooth(clamp((t - 1.75) / 0.4));
    word.current.style.transform = `translateY(${(lift * -innerHeight * 0.17).toFixed(1)}px) scale(${(1 - lift * (innerWidth < 861 ? 0.15 : 0.55)).toFixed(3)})`;
    mark.current.querySelectorAll<SVGPathElement>("path").forEach((a, i) => {
      const k = smooth(clamp((t - 1.95 - i * 0.2) / 0.3));
      a.style.strokeDashoffset = String(1 - k);
      a.style.opacity = k > 0.01 ? "1" : "0";
    });
    const land = clamp((t - 2.5) / 0.22);
    const head = mark.current.querySelector("circle")!;
    head.setAttribute("cy", (43 - (1 - land * land) * 130).toFixed(1));
    head.style.opacity = String(clamp(land * 4));
    setNow(t < 0.95 ? 0 : t < 1.85 ? 1 : 2);
  });

  return (
    <section className="name" ref={section}>
      <div className="name-stage">
        <h2 className="unseen">Why a bridge</h2>
        <p ref={word} className="name-word" role="img" aria-label="Calybrate becomes CalyBridge">
          <span aria-hidden="true">Caly</span>
          <span className="name-end" aria-hidden="true">
            <span data-end>{[..."brate"].map((c, i) => <i key={i}>{c}</i>)}</span>
            <span data-end>{[..."Bridge"].map((c, i) => <i key={i}>{c}</i>)}</span>
          </span>
        </p>
        <svg ref={mark} viewBox="0 0 252 224" aria-hidden="true">
          {ARCHES.map((a) => <path key={a.color} d={a.d} pathLength={1} fill="none" stroke={a.color} strokeWidth={a.width} strokeLinecap="round" />)}
          <circle cx="180" cy="43" r="20" fill="#f2efe7" />
        </svg>
        <div className="name-lines">
          {LINES.map((l, i) => <p key={l} className={i === now ? "now" : undefined}>{l}</p>)}
        </div>
      </div>
    </section>
  );
}
