"use client";

import { useRef, useState } from "react";
import { useScroll } from "@/components/motion";

const STAGES = [
  { tab: "Upload", title: "Share your CV.", text: "As it is. It does not need to be polished." },
  { tab: "Read", title: "We read what you have done.", text: "The people you led, the things you taught, the work you kept moving." },
  { tab: "Match", title: "We look for a place that needs it.", text: "Every match comes with its reasons, so you can see why." },
  { tab: "Your yes", title: "You hear first.", text: "Nothing goes to a company until you say yes." },
  { tab: "Placed", title: "Then the company hears.", text: "They find the person they were missing. You find your place." },
];
const LINES = [
  { y: 236, cv: "Led a team of 12", need: "Leads a team" },
  { y: 288, cv: "Trained 40 new starters", need: "Trains new staff" },
  { y: 340, cv: "Planned the shift rosters", need: "Plans the day" },
];
const PILL = [140, 220, 300];
const GAP = { x: 825, y: 222 };
const WINDOWS = [[825, 98], [939, 98], [1053, 98], [939, 222], [1053, 222]];
const FROM_CARD = { x: 534 - GAP.x, y: 116 - GAP.y };

const arch = (x: number, y: number, w = 92, h = 108) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Portrait({ x, y, back, body }: { x: number; y: number; back: string; body: string }) {
  return (
    <>
      <path d={arch(x, y)} fill={back} />
      <circle cx={x + 46} cy={y + 48} r="15" fill={body} />
      <path d={`M${x + 16} ${y + 108}V${y + 100}A30 28 0 0 1 ${x + 76} ${y + 100}V${y + 108}Z`} fill={body} />
    </>
  );
}

/** Pinned story: a CV is shared, read and matched, the person agrees, and the empty place in a team is filled. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);

  useScroll(
    section,
    (raw) => {
      const t = clamp((raw - 0.02) / 0.9) * 5;
      const seg = (from: number, length: number) => smooth(clamp((t - from) / length));
      const box = svg.current!;
      const set = (name: string, draw: (el: SVGElement, i: number) => void) =>
        box.querySelectorAll<SVGElement>(`[data-part="${name}"]`).forEach(draw);
      const fade = (name: string, v: number) => set(name, (el) => { el.style.opacity = String(v); });

      const drop = seg(0, 0.65);
      set("cv", (el) => {
        el.style.opacity = String(clamp(drop * 1.6));
        el.setAttribute("transform", `translate(${((drop - 1) * 300).toFixed(1)} 0) rotate(${((1 - drop) * -6).toFixed(2)} 190 240)`);
      });
      fade("slot", 1 - seg(0.45, 0.2));
      set("bar", (el) => el.setAttribute("width", String(280 * seg(0.45, 0.45))));
      fade("uploading", t < 0.92 ? 1 : 0);
      fade("uploaded", t < 0.92 ? 0 : 1);

      set("mark", (el, i) => el.setAttribute("width", String(308 * seg(1.05 + i * 0.24, 0.3))));
      const leave = 1 - seg(3, 0.25);
      set("thread-a", (el, i) => { el.style.strokeDashoffset = String(1 - seg(1.95 + i * 0.13, 0.35)); });
      set("thread-b", (el, i) => { el.style.strokeDashoffset = String(1 - seg(2.35 + i * 0.13, 0.35)); });
      set("need", (el, i) => {
        const v = seg(2.1 + i * 0.13, 0.3);
        el.style.opacity = String(v);
        el.setAttribute("transform", `translate(${((v - 1) * 40).toFixed(1)} 0)`);
      });
      fade("match", leave);
      box.classList.toggle("found", t > 2.75);

      const card = seg(3.1, 0.35);
      set("card", (el) => {
        el.style.opacity = String(card);
        el.setAttribute("transform", `translate(0 ${((1 - card) * 46).toFixed(1)})`);
      });
      box.classList.toggle("agreed", t > 3.7);

      const notice = seg(4.02, 0.3);
      set("notice", (el) => {
        el.style.opacity = String(notice);
        el.setAttribute("transform", `translate(0 ${((1 - notice) * 40).toFixed(1)})`);
      });
      fade("open", 1 - seg(3.88, 0.14));
      const cross = seg(4.3, 0.5);
      set("person", (el) => {
        el.style.opacity = String(card);
        const lift = Math.sin(Math.PI * cross) * -30;
        el.setAttribute("transform", `translate(${(FROM_CARD.x * (1 - cross)).toFixed(1)} ${(FROM_CARD.y * (1 - cross) + lift + (1 - card) * 46).toFixed(1)})`);
      });
      box.classList.toggle("placed", t > 4.78);

      // Narrow screens follow the action from left to right instead of shrinking the scene.
      if (innerWidth <= 960) {
        const width = Math.min(1200, (490 * box.clientWidth) / Math.max(1, box.clientHeight));
        const focus = 190 + 390 * seg(1.95, 0.6) + 405 * seg(4.05, 0.6);
        box.setAttribute("viewBox", `${clamp(focus - width / 2, 0, 1200 - width).toFixed(1)} 0 ${width.toFixed(1)} 490`);
      } else box.setAttribute("viewBox", "0 0 1200 490");

      rail.current?.style.setProperty("--done", String(t / 5));
      setNow(clamp(Math.floor(t + 0.06), 0, 4));
    },
    "pinned",
  );

  const go = (i: number) => {
    const el = section.current!;
    const top = el.getBoundingClientRect().top + scrollY - 80;
    scrollTo({ top: top + (el.offsetHeight - innerHeight + 80) * (0.02 + 0.9 * ((i + 0.93) / 5)), behavior: "smooth" });
  };

  return (
    <section className="journey" ref={section} aria-label="From your CV to a new place">
      <div className="journey-stage">
        <div className="wrap">
          <ol>
            {STAGES.map((s, i) => (
              <li key={s.tab} className={i === now ? "now" : undefined}>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="journey-scene">
            <svg ref={svg} className="found agreed placed" viewBox="0 0 1200 490" role="img" aria-label="An invented example. A customer service lead is matched with an open place in a bank’s client services team, says yes, and joins the team.">
              {/* The person's side */}
              <g data-part="slot" opacity="0">
                <rect x="20" y="24" width="340" height="442" rx="8" className="slot" />
                <text x="190" y="250" textAnchor="middle" className="small">Your CV goes here</text>
              </g>
              <g data-part="cv">
                <rect x="20" y="24" width="340" height="442" rx="8" className="paper" />
                <text x="48" y="64" className="small">Curriculum vitae (an invented example)</text>
                <text x="48" y="95" className="name">Customer service lead</text>
                <rect x="48" y="116" width="190" height="8" rx="4" className="ghost" />
                <rect x="48" y="136" width="270" height="8" rx="4" className="ghost" />
                <text x="48" y="190" className="strong">Experience</text>
                {LINES.map((l) => (
                  <g key={l.cv}>
                    <rect data-part="mark" x="36" y={l.y - 26} width="308" height="40" rx="5" fill="#c8dfdb" />
                    <text x="48" y={l.y}>{l.cv}</text>
                  </g>
                ))}
                <rect x="48" y="394" width="280" height="6" rx="3" className="ghost" />
                <rect data-part="bar" x="48" y="394" width="280" height="6" rx="3" fill="#3368a0" />
                <text data-part="uploading" x="48" y="432" className="small" opacity="0">Uploading</text>
                <text data-part="uploaded" x="48" y="432" className="small">Uploaded</text>
              </g>

              {/* The company's side */}
              <rect x="790" y="0" width="390" height="490" rx="8" fill="#3368a0" />
              <text x="825" y="42" className="light name">A bank in Colombo</text>
              <text x="825" y="70" className="mint">Client services team</text>
              {WINDOWS.map(([x, y]) => <Portrait key={`${x}-${y}`} x={x} y={y} back="#c8dfdb" body="#28547f" />)}
              <path d={arch(GAP.x, GAP.y)} className="gap-window" />
              <g data-part="open" opacity="0">
                <text x="825" y="386" className="mint">Open place</text>
                <text x="825" y="416" className="light name">Client services supervisor</text>
              </g>

              {/* Why they fit */}
              <g data-part="match" className="match" opacity="0">
                {LINES.map((l, i) => (
                  <g key={l.need}>
                    <path data-part="thread-a" pathLength={1} className="thread" d={`M344 ${l.y - 6}C400 ${l.y - 6} 400 ${PILL[i] + 26} 456 ${PILL[i] + 26}`} />
                    <path data-part="thread-b" pathLength={1} className="thread on-blue" d={`M704 ${PILL[i] + 26}C770 ${PILL[i] + 26} 765 ${GAP.y + 40 + i * 20} ${GAP.x} ${GAP.y + 40 + i * 20}`} />
                    <g data-part="need">
                      <rect x="456" y={PILL[i]} width="248" height="52" rx="26" fill="#28547f" />
                      <path d={`M480 ${PILL[i] + 27}l7 7 13 -15`} className="tick" />
                      <text x="516" y={PILL[i] + 33} className="light strong">{l.need}</text>
                    </g>
                  </g>
                ))}
              </g>

              {/* The person is told first */}
              <g data-part="card">
                <rect x="430" y="56" width="300" height="378" rx="8" className="paper" />
                <text x="580" y="94" textAnchor="middle" className="small">For you</text>
                <path d={arch(534, 116)} className="left-behind" />
                <text x="580" y="262" textAnchor="middle" className="name">Client services supervisor</text>
                <text x="580" y="290" textAnchor="middle">A bank in Colombo</text>
                <rect x="462" y="322" width="236" height="54" rx="27" className="yes" />
                <text x="580" y="355" textAnchor="middle" className="yes-text strong">Yes, introduce me</text>
                <text x="580" y="408" textAnchor="middle" className="small">Your choice, always</text>
              </g>

              {/* Then the company */}
              <g data-part="notice">
                <rect x="811" y="352" width="348" height="112" rx="8" fill="#f2efe7" />
                <g className="before">
                  <text x="835" y="396" className="name">Someone fits your team</text>
                  <text x="835" y="428">They would like to meet you.</text>
                </g>
                <g className="after">
                  <text x="835" y="396" className="name">The team is whole again</text>
                  <text x="835" y="428">And someone has a new start.</text>
                </g>
              </g>
              <g data-part="person"><Portrait x={GAP.x} y={GAP.y} back="#f2efe7" body="#1f2a35" /></g>
            </svg>
          </div>
          <div className="journey-rail" ref={rail}>
            {STAGES.map((s, i) => (
              <button key={s.tab} type="button" aria-current={i === now ? "step" : undefined} onClick={() => go(i)}>{s.tab}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
