"use client";

import { useRef } from "react";
import { useScroll } from "@/components/motion";

const STAGES = [
  { title: "This is where you are.", text: "A role has ended, or it has stopped taking you anywhere. The other side is hard to see." },
  { title: "We start with what you have done.", text: "Your CV and a few questions about how you like to work." },
  { title: "Then the directions it opens.", text: "Three to five of them, each tied to something real in your own history." },
  { title: "Someone goes through it with you.", text: "A consultant reads it, checks it and talks it over with you." },
  { title: "And you take the first step.", text: "You leave with a plan for the next 30 days. It begins with one small thing this week." },
];

const BASE = 560;
// x0, x1, height of the crown (centre of the stroke), width, colour
const ARCHES = [
  { x0: 190, x1: 410, top: 372, w: 40, c: "#94b6cc" },
  { x0: 410, x1: 680, top: 276, w: 48, c: "#6f9bbf" },
  { x0: 680, x1: 1000, top: 170, w: 56, c: "#3368a0" },
];
const STOPS = [
  { x: 95, y: 400 },
  ...ARCHES.map((a) => ({ x: (a.x0 + a.x1) / 2, y: a.top - a.w / 2 })),
  { x: 1130, y: 196 },
];
const shape = ({ x0, x1, top }: (typeof ARCHES)[number]) => {
  const r = (x1 - x0) / 2;
  return `M${x0} ${BASE}V${top + r}A${r} ${r} 0 0 1 ${x1} ${top + r}V${BASE}`;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Pinned scene: scrolling builds the bridge span by span and walks the person over it. */
export function Crossing() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const person = useRef<SVGGElement>(null);
  const water = useRef<SVGGElement>(null);
  const arches = useRef<(SVGPathElement | null)[]>([]);
  const captions = useRef<HTMLOListElement>(null);

  useScroll(
    section,
    (raw) => {
      const t = clamp((raw - 0.04) / 0.9) * 4;
      const leg = Math.min(3, Math.floor(t));
      const f = t - leg;
      ARCHES.forEach((_, i) => {
        const drawn = smooth(clamp((t - i) / 0.5));
        const el = arches.current[i];
        el?.setAttribute("stroke-dashoffset", String(1 - drawn));
        el?.setAttribute("opacity", drawn > 0.002 ? "1" : "0");
      });
      const hop = smooth(clamp((f - (leg < 3 ? 0.4 : 0.15)) / 0.55));
      const [a, b] = [STOPS[leg], STOPS[leg + 1]];
      const x = a.x + (b.x - a.x) * hop;
      const y = a.y + (b.y - a.y) * hop - Math.sin(Math.PI * hop) * 78;
      const lean = Math.sin(2 * Math.PI * hop) * -7 + Math.sin(Math.PI * hop) * 5;
      person.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})`);
      water.current?.setAttribute("transform", `translate(${(-raw * 220).toFixed(1)} 0)`);

      // On narrow screens the view follows the person instead of shrinking the bridge.
      const box = svg.current!;
      const width = (600 * box.clientWidth) / Math.max(1, box.clientHeight);
      const left = width < 1240 ? clamp(x - width * 0.45, 0, 1240 - width) : (1240 - width) / 2;
      box.setAttribute("viewBox", `${left.toFixed(1)} 0 ${width.toFixed(1)} 600`);

      const now = clamp(Math.floor(t + 0.35), 0, 4);
      captions.current?.querySelectorAll("li").forEach((li, i) => li.classList.toggle("now", i === now));
    },
    "pinned",
  );

  const end = STOPS[4];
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
        <svg ref={svg} viewBox="0 0 1240 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path d="M-900 400H120Q168 400 168 448V620H-900Z" fill="#c8dfdb" />
          <path d="M2200 196H1072Q1024 196 1024 244V620H2200Z" fill="#c8dfdb" />
          {ARCHES.map((a, i) => (
            <path key={a.c} ref={(el) => void (arches.current[i] = el)} d={shape(a)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={0} fill="none" stroke={a.c} strokeWidth={a.w} />
          ))}
          <g ref={water}>
            <path d={`M-960 548${"q40 -18 80 0t80 0".repeat(22)}V700H-960Z`} fill="#28547f" />
          </g>
          {/* Same build as the logo: an arch for the body, a dot for the head */}
          <g ref={person} transform={`translate(${end.x} ${end.y})`}>
            <path d="M-18 -4V-24A18 18 0 0 1 18 -24V-4" fill="none" stroke="#1f2a35" strokeWidth="13" strokeLinecap="round" />
            <circle cy="-70" r="16" fill="#1f2a35" />
          </g>
        </svg>
      </div>
    </section>
  );
}
