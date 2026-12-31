"use client";

import { useRef, useState } from "react";
import { useGlide } from "@/components/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const PARTS = [
  { title: "A clear picture", text: "A report that shows what their years with you have prepared them for." },
  { title: "Time with a person", text: "A consultant sits with them, one to one, to talk it through." },
  { title: "A way to begin", text: "A plan for the next 30 days, while the change is still fresh." },
  { title: "It all goes with them", text: "What is in the box belongs to the person. The company never sees inside." },
];

/* Where each thing hangs in the air while it is being talked about, and where it rests in the box: x, y, turn, size */
const SPOTS = [
  { air: [320, 172, -4, 1.18], rest: [214, 392, -9, 1] },
  { air: [320, 176, 0, 1.6], rest: [430, 404, 5, 1] },
  { air: [320, 172, 4, 1.18], rest: [352, 380, 4, 1] },
];
const place = (v: number[]) => `translate(${v[0].toFixed(1)} ${v[1].toFixed(1)}) rotate(${v[2].toFixed(2)}) scale(${v[3].toFixed(3)})`;

function Mug({ x, fill }: { x: number; fill: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className="steam" d="M-10 -44C-18 -56 -2 -62 -10 -76M8 -44C0 -56 16 -62 8 -76" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 -20H34A15 15 0 0 1 34 12H24" fill="none" stroke={fill} strokeWidth="9" />
      <path d="M-30 -34H30V16A20 20 0 0 1 10 36H-10A20 20 0 0 1 -30 16Z" fill={fill} />
      <ellipse cy="-34" rx="30" ry="6" fill="#7a4a2b" />
    </g>
  );
}

/** The box a person carries out on their last day. Scrolling fills it, then closes it. */
export function Keepsake() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [now, setNow] = useState(0);

  useGlide(section, (p) => {
    const box = svg.current;
    if (!box) return;
    const t = clamp((p + 0.02) / 0.94) * 3.9;
    const close = smooth(clamp((t - 3.1) / 0.45));
    SPOTS.forEach(({ air, rest }, i) => {
      const come = smooth(clamp((t - i + (i ? 0 : 0.35)) / 0.35));
      const drop = clamp((t - i - 0.62) / 0.33);
      const down = drop * drop;
      const v = air.map((a, k) => a + (rest[k] - a) * (k === 1 ? down : smooth(drop)));
      v[1] += (1 - come) * -260 + close * 190;
      v[2] += (1 - come) * (i % 2 ? 24 : -24);
      const thing = box.querySelector<SVGGElement>(`[data-thing="${i}"]`)!;
      thing.setAttribute("transform", place(v));
      thing.style.opacity = String(clamp(come * 2 - 0.4));
    });
    const shut = smooth(clamp((t - 3.3) / 0.35));
    const lid = box.querySelector<SVGGElement>("[data-lid]")!;
    lid.setAttribute("transform", `translate(0 ${((1 - shut) * -260).toFixed(1)})`);
    lid.setAttribute("opacity", String(clamp(shut * 2.5 - 0.2)));
    setNow(clamp(Math.floor(t + 0.04), 0, 3));
  });

  return (
    <section className="keep" ref={section}>
      <div className="keep-stage">
        <div className="wrap">
          <div className="keep-words">
            <h2>What each person receives</h2>
            <ol>
              {PARTS.map((p, i) => (
                <li key={p.title} className={i === now ? "now" : undefined}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <svg ref={svg} viewBox="0 0 640 680" aria-hidden="true">
            <defs><clipPath id="keep-in"><path d="M-400 -900H1040V430H-400Z" /></clipPath></defs>
            <path d="M60 640V280A260 260 0 0 1 580 280V640Z" fill="#dcebe8" />
            <ellipse cx="320" cy="640" rx="290" ry="16" fill="#28547f" opacity="0.22" />
            <path d="M130 390H510L550 430H90Z" fill="#23496f" />
            <path d="M130 390L90 430L16 398L62 362Z" fill="#d9d1bd" />
            <path d="M510 390L550 430L624 398L578 362Z" fill="#d9d1bd" />
            <g clipPath="url(#keep-in)">
              <g data-thing="2" transform={place(SPOTS[2].rest)}>
                <rect x="-92" y="-112" width="184" height="222" rx="14" fill="#3368a0" />
                <rect x="-92" y="-72" width="184" height="182" rx="12" fill="#fff" />
                <text x="-74" y="-83" fontSize="22" fontWeight="700" fill="#fff">30 days</text>
                {Array.from({ length: 30 }, (_, d) => <circle key={d} cx={-67 + (d % 6) * 27} cy={-46 + Math.floor(d / 6) * 29} r="9" fill={[2, 9, 18, 27].includes(d) ? "#3368a0" : "#c8dfdb"} />)}
              </g>
              <g data-thing="0" transform={place(SPOTS[0].rest)}>
                <rect x="-88" y="-116" width="176" height="236" rx="10" fill="#fff" />
                <text x="-68" y="-84" fontSize="20" fontWeight="700" fill="#1f2a35">Your report</text>
                <path d="M0 44C0 0 -52 6 -52 -46M0 44V-52M0 44C0 0 52 6 52 -46" fill="none" stroke="#3368a0" strokeWidth="8" strokeLinecap="round" />
                <circle cy="50" r="13" fill="#1f2a35" />
                {[-52, 0, 52].map((x) => <circle key={x} cx={x} cy="-52" r="10" fill="#c8dfdb" stroke="#3368a0" strokeWidth="5" />)}
                <path d="M-66 84H66M-66 100H20" stroke="#c8dfdb" strokeWidth="7" strokeLinecap="round" />
              </g>
              <g data-thing="1" transform={place(SPOTS[1].rest)}>
                <Mug x={-40} fill="#f2efe7" />
                <Mug x={36} fill="#6f9bbf" />
              </g>
            </g>
            <path d="M90 430H550L536 640H104Z" fill="#f2efe7" />
            <path d="M90 430H550L548.500 452H91.500Z" fill="#e3ddcf" />
            <rect x="272" y="478" width="96" height="30" rx="15" fill="#28547f" />
            <text x="320" y="574" textAnchor="middle" fontSize="30" fontWeight="700" letterSpacing="-0.6" fill="#1f2a35">Theirs to keep</text>
            <g data-lid opacity="0">
              <path d="M118 384H522L566 414H74Z" fill="#fbf9f3" />
              <path d="M74 414H566V456H74Z" fill="#ddd5c2" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
