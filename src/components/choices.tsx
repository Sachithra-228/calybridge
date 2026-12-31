"use client";

import Link from "next/link";
import { useState } from "react";

const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;

function Figure({ x, y, back, body }: { x: number; y: number; back: string; body: string }) {
  return (
    <>
      <path d={arch(x, y, 84, 104)} fill={back} />
      <circle cx={x + 42} cy={y + 45} r="14" fill={body} />
      <path d={`M${x + 14} ${y + 104}V${y + 96}A28 27 0 0 1 ${x + 70} ${y + 96}V${y + 104}Z`} fill={body} />
    </>
  );
}

const CHOICES = [
  {
    href: "/how-it-works",
    title: "For you",
    text: "See what happens, from sharing your CV to your first step.",
    art: (
      <>
        {["M100 158C190 158 200 50 330 50", "M100 158H380", "M100 158C190 158 200 250 330 250"].map((d, i) => (
          <path key={d} d={d} pathLength={1} className="draw" style={{ transitionDelay: `${0.15 + i * 0.12}s` }} fill="none" stroke="#c8dfdb" strokeWidth="4" strokeLinecap="round" />
        ))}
        {[[330, 50], [380, 158], [330, 250]].map(([x, y], i) => (
          <circle key={y} cx={x} cy={y} r="15" className="pop" style={{ transitionDelay: `${0.6 + i * 0.12}s` }} fill="#f2efe7" />
        ))}
        <Figure x={16} y={106} back="#f2efe7" body="#1f2a35" />
      </>
    ),
  },
  {
    href: "/companies",
    title: "For companies",
    text: "Give each person who is leaving something useful to take with them.",
    art: (
      <>
        {[16, 138, 260].map((x, i) => (
          <g key={x}>
            <Figure x={x} y={36} back="#fff" body="#28547f" />
            <g className="pop" style={{ transitionDelay: `${0.2 + i * 0.14}s` }}>
              <rect x={x + 4} y="166" width="76" height="96" rx="6" fill="#28547f" />
              <path d={`M${x + 18} 190H${x + 66}M${x + 18} 206H${x + 54}`} stroke="#a9c5dc" strokeWidth="5" strokeLinecap="round" />
              <path d={`M${x + 28} 234l9 9 18 -20`} fill="none" stroke="#f2efe7" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        ))}
      </>
    ),
  },
  {
    href: "/promises",
    title: "Our promises",
    text: "No scores and no ranking. You read everything first.",
    art: (
      <>
        <text x="10" y="142" fontSize="128" fontWeight="700" letterSpacing="-6" fill="#6f9bbf">82%</text>
        <path d="M8 104L290 92" pathLength={1} className="draw" style={{ transitionDelay: "0.2s" }} fill="none" stroke="#f2efe7" strokeWidth="9" strokeLinecap="round" />
        <g className="pop" style={{ transitionDelay: "0.6s" }}>
          <text x="14" y="210" fontSize="27" fontWeight="700" fill="#f2efe7">“Because you led</text>
          <text x="14" y="246" fontSize="27" fontWeight="700" fill="#f2efe7">a team of 12.”</text>
        </g>
      </>
    ),
  },
];

/** Three panels; the one you point at opens up. On narrow screens all of them are open. */
export function Choices() {
  const [open, setOpen] = useState(0);
  return (
    <section className="doors">
      <div className="wrap">
        <h2 data-reveal="up">Where would you like to start?</h2>
        <ul>
          {CHOICES.map((c, i) => (
            <li key={c.href} className={i === open ? "open" : undefined} onPointerEnter={() => setOpen(i)} onFocus={() => setOpen(i)}>
              <Link href={c.href}>
                <svg viewBox="0 0 410 290" aria-hidden="true">{c.art}</svg>
                <strong>{c.title}</strong>
                <span>{c.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
