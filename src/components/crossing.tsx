"use client";

import { useRef } from "react";
import { useScroll } from "@/components/motion";

const STAGES = [
  { title: "From where you are, the other side can be hard to see.", text: "So we build the way across with you, one span at a time." },
  { title: "First, your experience.", text: "Your CV, and a few questions about how you like to work." },
  { title: "Then, your directions.", text: "Three to five of them, each tied to something real in your own history." },
  { title: "Then, a person.", text: "A consultant reads it, checks it and talks it over with you." },
  { title: "And your first step.", text: "You leave with a plan for the next 30 days. It begins with one small thing this week." },
];

const BASE = 640;
const DEPTH = 16;
// x0 and x1 are pier centres, top is the crown, w the width of the stone
const ARCHES = [
  { x0: 178, x1: 424, top: 372, w: 34, face: "#a9c5dc", side: "#7d9fbb", label: "Experience" },
  { x0: 424, x1: 706, top: 282, w: 40, face: "#6f9bbf", side: "#4d7ba2", label: "Directions" },
  { x0: 706, x1: 1024, top: 180, w: 46, face: "#3368a0", side: "#234f7c", label: "A person" },
];
const shape = ({ x0, x1, top }: (typeof ARCHES)[number], dx = 0) => {
  const r = (x1 - x0) / 2;
  return `M${x0 + dx} ${BASE}V${top + r}A${r} ${r} 0 0 1 ${x1 + dx} ${top + r}V${BASE}`;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Pinned scene: scrolling raises the bridge span by span. */
export function Crossing() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const spans = useRef<(SVGGElement | null)[]>([]);
  const captions = useRef<HTMLOListElement>(null);

  useScroll(
    section,
    (raw) => {
      const t = clamp((raw - 0.03) / 0.85) * 4;
      ARCHES.forEach((_, i) => {
        const g = spans.current[i];
        if (!g) return;
        const drawn = smooth(clamp((t - i - 0.35) / 0.75));
        g.style.setProperty("--left", String(1 - drawn));
        g.style.opacity = drawn > 0.002 ? "1" : "0";
        g.classList.toggle("built", drawn > 0.96);
      });
      const box = svg.current!;
      box.classList.toggle("arrived", t > 3.5);

      // On narrow screens the view moves along the bridge instead of shrinking it.
      const width = (600 * box.clientWidth) / Math.max(1, box.clientHeight);
      const x = 100 + 1040 * smooth(clamp(t / 3.8));
      const left = width < 1240 ? clamp(x - width * 0.5, 0, 1240 - width) : (1240 - width) / 2;
      box.setAttribute("viewBox", `${left.toFixed(1)} 0 ${width.toFixed(1)} 600`);

      const now = clamp(Math.floor(t + 0.3), 0, 4);
      captions.current?.querySelectorAll("li").forEach((li, i) => li.classList.toggle("now", i === now));
    },
    "pinned",
  );

  return (
    <section className="crossing" ref={section} aria-label="How Calybridge carries you across">
      <div className="stage">
        <ol ref={captions}>
          {STAGES.map((s, i) => (
            <li key={s.title} className={i === 0 ? "now" : undefined}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <svg ref={svg} className="arrived" viewBox="0 0 1240 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="ground" x2="0" y2="1">
              <stop offset="0" stopColor="#c8dfdb" />
              <stop offset="1" stopColor="#9fc0c4" />
            </linearGradient>
            {/* The scene settles into the page instead of ending on a line */}
            <linearGradient id="mist" x2="0" y2="1">
              <stop offset="0" stopColor="#f2efe7" stopOpacity="0" />
              <stop offset="0.48" stopColor="#f2efe7" />
            </linearGradient>
          </defs>
          <path d="M-900 414C-500 380 -100 420 60 418C130 418 162 440 172 500L190 640H-900Z" fill="url(#ground)" />
          <path d="M2200 180C1800 220 1300 190 1130 200C1064 204 1040 236 1034 300L1016 640H2200Z" fill="url(#ground)" />
          <path className="plan" d={ARCHES.map((a) => shape(a)).join("")} fill="none" />
          {ARCHES.map((a, i) => (
            <g key={a.label} ref={(el) => void (spans.current[i] = el)} className="span-arch built" fill="none" strokeWidth={a.w}>
              <path d={shape(a, DEPTH)} pathLength={1} stroke={a.side} />
              <path d={shape(a)} pathLength={1} stroke={a.face} />
              <text x={(a.x0 + a.x1) / 2 + DEPTH / 2} y="486" textAnchor="middle">{a.label}</text>
            </g>
          ))}
          <text className="far-side" x="1136" y="176" textAnchor="middle">Your first step</text>
          <rect x="-960" y="500" width="3200" height="200" fill="url(#mist)" />
        </svg>
      </div>
    </section>
  );
}
