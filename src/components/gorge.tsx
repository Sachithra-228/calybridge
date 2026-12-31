"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DIRECTIONS, EXPERIENCE } from "@/components/example";
import { motionOn, useGlide } from "@/components/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ARCHES = [0, 1, 3];
const LABELS = ["Learn", "Practise", "Begin"];

/** A deck from a to b, standing on n arches. With no arches it is a single slab of stone. */
function bridge(a: number, b: number, top: number, floor: number, n: number, over: number) {
  const deck = n ? 26 : 20;
  if (!n) return `M${a - over} ${top - 6}H${b + over}V${top + deck - 6}H${a - over}Z`;
  const span = (b - a) / n;
  const pier = Math.min(22, span * 0.14);
  let d = `M${a - over} ${top - 6}H${b + over}V${top + 14}H${b}V${floor}H${a}V${top + 14}H${a - over}Z`;
  for (let i = 0; i < n; i++) {
    const l = a + i * span + pier / 2;
    const r = l + span - pier;
    // Wide openings flatten into an ellipse so the crown always sits under the deck
    const ry = Math.min((r - l) / 2, (floor - top) * 0.72);
    const spring = top + deck + ry;
    d += `M${l} ${floor}V${spring}A${(r - l) / 2} ${ry} 0 0 1 ${r} ${spring}V${floor}Z`;
  }
  return d;
}

/** Two hillsides with a gap that grows: a step, an arch, a whole bridge. The rock below is made of the person's own experience. */
export function Gorge() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const last = useRef(0.62);
  const [now, setNow] = useState(0);
  const [across, setAcross] = useState(true);

  const draw = (t: number) => {
    const box = svg.current;
    if (!box) return;
    last.current = t;
    const w = box.clientWidth;
    const h = box.clientHeight;
    const get = (name: string) => box.querySelector(`[data-part="${name}"]`)!;
    const seg = (from: number, length: number) => smooth(clamp((t - from) / length));

    const narrow = w < 700;
    const gaps = narrow ? [0.13, 0.32, 0.64] : [0.06, 0.18, 0.46];
    const wide = (gaps[0] + (gaps[1] - gaps[0]) * seg(0.88, 0.3) + (gaps[2] - gaps[1]) * seg(1.88, 0.3)) * w;
    const middle = w * 0.5;
    const a = middle - wide / 2;
    const b = middle + wide / 2;
    const top = Math.max(h * 0.32, Math.min(118, h * 0.42));
    box.setAttribute("viewBox", `0 0 ${w} ${h}`);
    get("near").setAttribute("d", `M0 ${top + 8}C${a * 0.3} ${top - 14} ${a * 0.6} ${top} ${a - 14} ${top}Q${a} ${top} ${a} ${top + 14}L${a - 8} ${top + h * 0.2}L${a + 4} ${top + h * 0.38}L${a - 6} ${h + 2}H0Z`);
    get("far").setAttribute("d", `M${w} ${top - 4}C${w - (w - b) * 0.3} ${top + 12} ${w - (w - b) * 0.6} ${top} ${b + 14} ${top}Q${b} ${top} ${b} ${top + 14}L${b + 10} ${top + h * 0.24}L${b - 3} ${top + h * 0.42}L${b + 6} ${h + 2}H${w}Z`);
    get("home").setAttribute("transform", `translate(${a - Math.min(a * 0.56, 150)} ${top + 5}) scale(${Math.min(1.1, (top - 2) / 112, a / 90)})`);
    get("goal").setAttribute("transform", `translate(${b + Math.min((w - b) * 0.56, 150)} ${top + 6}) scale(${Math.min(1.1, (top - 2) / 112, (w - b) / 90)})`);

    const i = clamp(Math.floor(t), 0, 2);
    const built = seg(i + 0.16, 0.36) * (i < 2 ? 1 - seg(i + 0.78, 0.12) : 1);
    get("stone").setAttribute("d", bridge(a, b, top, h + 2, ARCHES[i], narrow ? 12 : 26));
    const reveal = get("reveal");
    reveal.setAttribute("x", String(a - 30));
    reveal.setAttribute("width", String((wide + 60) * built));
    reveal.setAttribute("height", String(h + 10));
    box.querySelectorAll<SVGTextElement>("[data-part=label]").forEach((el, k) => {
      el.setAttribute("x", String(a + (wide / 3) * (k + 0.5)));
      el.setAttribute("y", String(h - (narrow ? 18 : 30)));
      el.style.opacity = i === 2 ? String(clamp((built * 3 - k - 0.6) * 2.5)) : "0";
    });
    setNow(clamp(Math.floor(t + 0.08), 0, 2));
    setAcross(built > 0.95);
  };

  useGlide(section, (p) => draw(clamp((p - 0.02) / 0.94) * 2.75));
  useLayoutEffect(() => {
    // Also runs without motion, where the buttons switch between finished pictures
    const again = () => draw(last.current);
    if (!motionOn()) again();
    const ro = new ResizeObserver(again);
    ro.observe(svg.current!);
    return () => ro.disconnect();
  }, []);

  const go = (i: number) => {
    if (!motionOn()) return draw(i + 0.62);
    const el = section.current!;
    const start = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: start + (0.02 + (0.94 * (i + 0.62)) / 2.75) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <section className="gorge" ref={section} aria-label="Three kinds of move">
      <div className="gorge-stage">
        <div className="wrap">
          <div className="moves" role="group" aria-label="Kinds of move">
            {DIRECTIONS.map((d, i) => (
              <button key={d.band} type="button" aria-pressed={i === now} onClick={() => go(i)}>{d.band}</button>
            ))}
          </div>
          <ol>
            {DIRECTIONS.map((d, i) => (
              <li key={d.band} className={i === now ? "now" : undefined}>
                <p className="meaning">{d.meaning}</p>
                <div>
                  <h2>{d.role}</h2>
                  <p><b>First step:</b> {d.next}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <svg ref={svg} className={across ? "land across" : "land"} aria-hidden="true">
          <defs>
            <clipPath id="gorge-reveal"><rect data-part="reveal" x="0" y="0" width="0" height="0" /></clipPath>
          </defs>
          <svg viewBox="0 0 1200 400" preserveAspectRatio="none">
            <path d="M0 210C150 130 280 170 420 210S700 270 860 190S1100 120 1200 170V400H0Z" fill="#8fb3cc" />
            <path d="M0 290C180 230 330 300 520 280S860 220 1000 270S1150 300 1200 280V400H0Z" fill="#6f9bbf" />
          </svg>
          <g data-part="home">
            <path d="M-34 0V-50A34 34 0 0 1 34 -50V0Z" fill="#f2efe7" />
            <circle cy="-46" r="12" fill="#1f2a35" />
            <path d="M-23 0V-5A23 22 0 0 1 23 -5V0Z" fill="#1f2a35" />
          </g>
          <g data-part="goal" className="goal">
            <path className="glow" d="M-46 0V-62A46 46 0 0 1 46 -62V0Z" />
            <path className="door" d="M-34 0V-62A34 34 0 0 1 34 -62V0Z" />
          </g>
          <path data-part="near" fill="#28547f" />
          <path data-part="far" fill="#28547f" />
          <g clipPath="url(#gorge-reveal)">
            <path data-part="stone" fill="#fbf9f3" fillRule="evenodd" />
          </g>
          {LABELS.map((l) => <text key={l} data-part="label" textAnchor="middle">{l}</text>)}
        </svg>
        <div className="rock">
          <p className="wrap">An invented person, and what they have done</p>
          <ul>
            {DIRECTIONS.map((d, i) => (
              <li key={d.band} className={i === now ? "lit" : undefined}>
                <div className="wrap">
                  {d.uses.map((u) => <span key={u}>{EXPERIENCE[u]}</span>)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
