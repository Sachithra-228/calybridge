"use client";

import { useLayoutEffect, useRef } from "react";
import { motionOn } from "@/components/motion";

const SPAN = 158;
const PIER = 40;
const LEFT = 89;
const DECK = 560;
const SPRING = 676;
const hole = (i: number, dx = 0) => {
  const x0 = LEFT + i * SPAN + PIER / 2 + dx;
  const x1 = x0 + SPAN - PIER;
  const r = (SPAN - PIER) / 2;
  return `M${x0 - 5} 960L${x0} ${SPRING}A${r} ${r} 0 0 1 ${x1} ${SPRING}L${x1 + 5} 960Z`;
};
const HOLES = Array.from({ length: 9 }, (_, i) => i);
const all = (dx = 0) => HOLES.map((i) => hole(i, dx)).join("");

/** Rows of tea bushes that follow the slope of a hill. */
const rows = (start: string, count: number, gap: number) =>
  Array.from({ length: count }, (_, i) => <path key={i} d={start} transform={`translate(0 ${i * gap})`} opacity={0.5 - i * 0.03} />);

/** A nine-arch viaduct in Sri Lankan hill country. Layers drift at different speeds with scroll and pointer. */
export function Landscape() {
  const svg = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    if (!motionOn()) return;
    const layers = [...svg.current!.querySelectorAll<SVGGElement>("[data-depth]")];
    let tx = 0;
    let x = 0;
    let frame = 0;
    const draw = () => {
      x += (tx - x) * 0.07;
      const down = Math.min(scrollY, 1200);
      for (const l of layers) {
        const d = Number(l.dataset.depth);
        l.setAttribute("transform", `translate(${(-x * d * 26).toFixed(2)} ${(down * (1 - d) * 0.28).toFixed(2)})`);
      }
      frame = Math.abs(tx - x) > 0.002 ? requestAnimationFrame(draw) : 0;
    };
    const ask = () => {
      if (!frame && scrollY < 1300) frame = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ask();
    };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <svg ref={svg} className="landscape" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.24" stopColor="#f2efe7" stopOpacity="0.85" />
          <stop offset="1" stopColor="#f2efe7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="far" x2="0" y2="1">
          <stop offset="0" stopColor="#86abc6" />
          <stop offset="1" stopColor="#cfe0df" />
        </linearGradient>
        <linearGradient id="mid" x2="0" y2="1">
          <stop offset="0" stopColor="#5d8db5" />
          <stop offset="1" stopColor="#a9c8d1" />
        </linearGradient>
        <linearGradient id="valley" x2="0" y2="1">
          <stop offset="0" stopColor="#3f75a8" />
          <stop offset="1" stopColor="#6b9abc" />
        </linearGradient>
        <linearGradient id="stone" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf9f3" />
          <stop offset="0.55" stopColor="#ece8dc" />
          <stop offset="1" stopColor="#b9c9cd" />
        </linearGradient>
        <mask id="soffit" maskUnits="userSpaceOnUse" x="0" y="500" width="1600" height="460">
          <path d={all()} fill="#fff" />
          <path d={all(-15)} fill="#000" />
        </mask>
      </defs>
      {/* The scene sits low so the words above it stay on clear sky */}
      <g transform="translate(0 112)">
      <g data-depth="0.1">
        <circle cx="1340" cy="440" r="215" fill="url(#glow)" />
      </g>
      <g data-depth="0.25">
        <path d="M-80 560C90 520 190 530 300 545S520 540 660 500S900 390 1030 430S1230 510 1350 450S1560 380 1700 430V960H-80Z" fill="url(#far)" />
      </g>
      <g data-depth="0.45">
        <path d="M-80 590C60 560 160 560 280 590S560 640 760 600S1080 560 1240 520S1500 400 1700 470V960H-80Z" fill="url(#mid)" />
      </g>
      <g data-depth="0.65">
        <path d="M-80 640C140 600 260 700 480 740S960 760 1120 720S1420 600 1700 630V960H-80Z" fill="url(#valley)" />
      </g>
      <g data-depth="0.8">
        <g className="viaduct-build">
          <rect x="60" y="600" width="1480" height="360" fill="#64829a" mask="url(#soffit)" />
          <path d={`M${LEFT - 200} ${DECK}H${LEFT + 9 * SPAN + 200}V960H${LEFT - 200}Z${all()}`} fill="url(#stone)" fillRule="evenodd" />
          {HOLES.map((i) => {
            const c = LEFT + i * SPAN + SPAN / 2;
            const r = (SPAN - PIER) / 2;
            return (
              <g key={i} fill="none" stroke="#c9c8bd" strokeWidth="3">
                <path d={`M${c - r - 9} ${SPRING}A${r + 9} ${r + 9} 0 0 1 ${c + r + 9} ${SPRING}`} />
                <path d={`M${c + r + 1} ${SPRING + 2}H${c + r + PIER - 1}`} strokeWidth="6" />
              </g>
            );
          })}
          <rect x="-111" y={DECK - 16} width="1822" height="20" fill="#fff" />
          <rect x="-111" y={DECK + 4} width="1822" height="6" fill="#b8c2c2" />
        </g>
      </g>
      <g data-depth="1">
        <path d="M-80 520C40 520 110 580 190 660S360 800 560 830S700 960 700 960H-80Z" fill="#28547f" />
        <g fill="none" stroke="#6f9bbf" strokeWidth="2.5">{rows("M-80 548C36 548 104 604 182 684S340 818 540 850", 9, 27)}</g>
        <path d="M1700 500C1570 510 1500 590 1420 670S1230 800 1040 836S900 960 900 960H1700Z" fill="#28547f" />
        <g fill="none" stroke="#6f9bbf" strokeWidth="2.5">{rows("M1700 530C1580 540 1510 616 1430 694S1250 822 1060 858", 9, 27)}</g>
      </g>
      </g>
      <path d="M-80 838Q800 930 1680 838V960H-80Z" fill="#fff" />
    </svg>
  );
}
