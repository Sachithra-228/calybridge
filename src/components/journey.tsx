"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useScroll } from "@/components/motion";

const STAGES = [
  { title: "Share your CV.", text: "As it is. It does not need to be polished." },
  { title: "We read what you have done.", text: "The people you led, the things you taught, the work you kept moving." },
  { title: "We look for a place that needs it.", text: "Every match comes with its reasons, so you can see why." },
  { title: "You hear first.", text: "Nothing goes to a company until you say yes." },
  { title: "Then the company hears.", text: "They find the person they were missing. You find your place." },
];
const LINES = [
  { y: 256, cv: "Led a team of 12 customer service staff", need: "Leads a team" },
  { y: 286, cv: "Trained 40 new starters in four years", need: "Trains new staff" },
  { y: 316, cv: "Planned the weekly shift rosters", need: "Plans the day" },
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

/** The CV itself. The person and every detail are invented; the caption beside it says so. */
function Paper() {
  return (
    <>
      <rect x="20" y="24" width="340" height="442" rx="8" className="paper" />
      <path d="M20 122V32A8 8 0 0 1 28 24H352A8 8 0 0 1 360 32V122Z" fill="#28547f" />
      <clipPath id="photo"><circle cx="78" cy="73" r="32" /></clipPath>
      <g clipPath="url(#photo)">
        <rect x="46" y="41" width="64" height="64" fill="#c8dfdb" />
        <path d="M60 92C56 58 64 51 78 51S100 58 96 92Z" fill="#1f2a35" />
        <path d="M72 78H84V92H72Z" fill="#a8714f" />
        <ellipse cx="78" cy="71" rx="11" ry="13" fill="#bd8461" />
        <path d="M66 70C67 59 74 56 81 58C87 59 90 64 90 70C85 68 81 65 79 61C77 66 72 69 66 70Z" fill="#1f2a35" />
        <path d="M50 108C51 94 62 89 72 88L78 96L84 88C94 89 105 94 106 108Z" fill="#3368a0" />
        <path d="M72 88L78 96L84 88L87 90L78 104L69 90Z" fill="#fff" />
      </g>
      <text x="126" y="62" className="light cv-title">Customer Service</text>
      <text x="126" y="83" className="light cv-title">Team Leader</text>
      <text x="126" y="103" className="cv-text mint">11 years of experience · Colombo</text>

      <text x="48" y="144" className="cv-head">Profile</text>
      <text x="48" y="160" className="cv-text">Customer service leader with a background in</text>
      <text x="48" y="174" className="cv-text">contact centres, team training and shift planning.</text>

      <text x="48" y="197" className="cv-head">Experience</text>
      <text x="48" y="214" className="cv-job">Customer Service Team Leader</text>
      <text x="332" y="214" textAnchor="end" className="cv-text">2019 – 2026</text>
      <text x="48" y="230" className="cv-text">Contact centre, Colombo</text>
      <text x="48" y="348" className="cv-job">Customer Service Officer</text>
      <text x="332" y="348" textAnchor="end" className="cv-text">2015 – 2019</text>
      <text x="48" y="364" className="cv-text">Handled 60 customer calls a day</text>

      <text x="48" y="391" className="cv-head">Education</text>
      <text x="48" y="408" className="cv-text">Diploma in Business</text>
      <text x="48" y="423" className="cv-text">Management, 2014</text>
      <text x="204" y="391" className="cv-head">Languages</text>
      <text x="204" y="408" className="cv-text">Sinhala, English</text>
      <text x="204" y="423" className="cv-text">and Tamil</text>
    </>
  );
}

// Where the camera looks: from this moment, travel for this long, to this point, this close
const SHOTS = [
  [1.02, 0.45, 190, 288, 1.26],
  [1.9, 0.6, 600, 245, 0.94],
  [3, 0.42, 580, 245, 1.14],
  [4, 0.45, 850, 245, 1],
  [4.62, 0.38, 985, 245, 1.06],
];

/** Pinned story: a CV is shared, read and matched, the person agrees, and the empty place in a team is filled. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const target = useRef(0);
  const at = useRef(-1);
  const frame = useRef(0);
  const [now, setNow] = useState(0);

  const draw = (t: number) => {
      const seg = (from: number, length: number) => smooth(clamp((t - from) / length));
      const box = svg.current;
      if (!box) return;
      const set = (name: string, apply: (el: SVGElement, i: number) => void) =>
        box.querySelectorAll<SVGElement>(`[data-part="${name}"]`).forEach(apply);
      const fade = (name: string, v: number) => set(name, (el) => { el.style.opacity = String(v); });

      const drop = seg(0, 0.65);
      set("cv", (el) => {
        el.style.opacity = String(1 - seg(2.95, 0.35));
        el.setAttribute("transform", `translate(${((1 - drop) * 60).toFixed(1)} ${((1 - drop) * 300).toFixed(1)}) rotate(${((1 - drop) * 7).toFixed(2)} 190 240)`);
      });
      fade("slot", 1 - seg(0.45, 0.2));
      fade("hint", 1 - clamp(drop * 6));
      set("bar", (el) => el.setAttribute("width", String(40 + 180 * seg(0.45, 0.45))));
      fade("file", seg(0.3, 0.2) * (1 - seg(1.05, 0.2)));
      fade("uploading", t < 0.92 ? 1 : 0);
      fade("uploaded", t < 0.92 ? 0 : 1);

      set("mark", (el, i) => el.setAttribute("width", String(308 * seg(1.3 + i * 0.13, 0.26))));
      const scan = clamp((t - 1) / 0.86);
      set("scan", (el) => {
        el.style.opacity = String(Math.min(1, scan * 8, (1 - scan) * 8));
        el.setAttribute("transform", `translate(0 ${(126 + scan * 334).toFixed(1)})`);
      });
      const leave = 1 - seg(3, 0.25);
      set("thread-a", (el, i) => { el.style.strokeDashoffset = String(1 - seg(1.95 + i * 0.13, 0.35)); });
      set("thread-b", (el, i) => { el.style.strokeDashoffset = String(1 - seg(2.35 + i * 0.13, 0.35)); });
      set("need", (el, i) => {
        const v = seg(1.95 + i * 0.13, 0.45);
        el.style.opacity = String(clamp(v * 5));
        el.setAttribute("transform", `translate(${(-420 * (1 - v)).toFixed(1)} ${((LINES[i].y - 26 - PILL[i]) * (1 - v) - Math.sin(Math.PI * v) * 26).toFixed(1)})`);
      });
      fade("match", leave);
      box.classList.toggle("found", t > 2.75);

      const card = seg(3.1, 0.35);
      set("card", (el) => {
        el.style.opacity = String(card * (1 - seg(4.5, 0.25)));
        el.setAttribute("transform", `translate(0 ${((1 - card) * 46).toFixed(1)})`);
      });
      box.classList.toggle("agreed", t > 3.66);
      const press = 1 - 0.07 * Math.sin(Math.PI * clamp((t - 3.55) / 0.22));
      set("button", (el) => el.setAttribute("transform", `translate(${580 * (1 - press)} ${349 * (1 - press)}) scale(${press})`));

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
      set("ring", (el, i) => {
        const v = clamp((t - 4.74 - i * 0.06) / 0.2);
        const grow = 1 + v * 0.7;
        el.style.opacity = String(v && 1 - v);
        el.setAttribute("transform", `translate(${(GAP.x + 46) * (1 - grow)} ${(GAP.y + 54) * (1 - grow)}) scale(${grow})`);
      });

      // The camera: the caption keeps the left side, or the top on narrow screens
      const w = box.clientWidth;
      const h = box.clientHeight;
      const narrow = w <= 960;
      let [x, y, zoom] = [190, 245, 1];
      for (const [from, length, sx, sy, sz] of SHOTS) {
        const k = seg(from, length);
        x += (sx - x) * k;
        y += (sy - y) * k;
        zoom += (sz - zoom) * k;
      }
      const room = narrow ? h - 190 : h;
      const scale = narrow ? Math.min(room / 510, w / 410) : (room / 545) * zoom;
      const px = w * (narrow ? 0.5 : 0.67);
      const py = narrow ? 180 + room / 2 : h / 2;
      if (narrow && x > 600) x = 985 - (985 - x) * 1.05;
      box.setAttribute("viewBox", `0 0 ${w} ${h}`);
      set("camera", (el) => el.setAttribute("transform", `translate(${(px - x * scale).toFixed(2)} ${(py - (narrow ? 245 : y) * scale).toFixed(2)}) scale(${scale.toFixed(4)})`));

      setNow(clamp(Math.floor(t + 0.06), 0, 4));
  };

  useScroll(
    section,
    (raw) => {
      target.current = clamp((raw - 0.02) / 0.93) * 5;
      if (at.current < 0) draw((at.current = target.current));
      // Ease towards the scroll position so wheel steps feel like one movement
      const glide = () => {
        const gap = target.current - at.current;
        at.current = Math.abs(gap) < 0.001 ? target.current : at.current + gap * 0.14;
        draw(at.current);
        frame.current = at.current === target.current ? 0 : requestAnimationFrame(glide);
      };
      frame.current ||= requestAnimationFrame(glide);
    },
    "pinned",
  );
  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0; // or the next mount would think it is still gliding
    },
    [],
  );

  const drift = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    svg.current!.style.setProperty("--dx", `${((e.clientX / innerWidth - 0.5) * -26).toFixed(1)}px`);
    svg.current!.style.setProperty("--dy", `${((e.clientY / innerHeight - 0.5) * -18).toFixed(1)}px`);
  };

  return (
    <section className="journey" data-step={now} ref={section} onPointerMove={drift} aria-label="From your CV to a new place">
      <div className="journey-stage">
          <ol>
            {STAGES.map((s, i) => (
              <li key={s.title} className={i === now ? "now" : undefined}>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                {i === 0 && <small>The CV shown is an invented example.</small>}
              </li>
            ))}
          </ol>
          <div className="journey-scene">
            <svg ref={svg} className="found agreed placed" viewBox="0 0 1200 490" role="img" aria-label="An invented example. A customer service team leader is matched with an open place in a bank’s client services team, says yes, and joins the team.">
              <defs>
                <linearGradient id="scan" x2="0" y2="1">
                  <stop offset="0" stopColor="#3368a0" stopOpacity="0" />
                  <stop offset="1" stopColor="#3368a0" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <g data-part="camera">
              {/* The person's side */}
              <g data-part="slot" opacity="0">
                <rect x="20" y="24" width="340" height="442" rx="8" className="slot" />
                <text data-part="hint" x="190" y="250" textAnchor="middle" className="small">Your CV goes here</text>
              </g>
              <g data-part="cv">
                <Paper />
                {LINES.map((l) => (
                  <g key={l.cv}>
                    <rect data-part="mark" x="36" y={l.y - 19} width="308" height="28" rx="5" fill="#c8dfdb" />
                    <circle cx="51" cy={l.y - 5} r="2.5" fill="#3368a0" />
                    <text x="62" y={l.y} className="cv-line">{l.cv}</text>
                  </g>
                ))}
                <g data-part="scan" opacity="0">
                  <rect x="20" y="-64" width="340" height="64" fill="url(#scan)" />
                  <rect x="20" y="-2" width="340" height="3" fill="#3368a0" />
                </g>
                <g data-part="file">
                  <rect x="80" y="444" width="220" height="40" rx="20" fill="#6f9bbf" />
                  <rect data-part="bar" x="80" y="444" width="220" height="40" rx="20" fill="#28547f" />
                  <text data-part="uploading" x="190" y="469" textAnchor="middle" className="file-text" opacity="0">Uploading</text>
                  <g data-part="uploaded">
                    <path d="M138 465l6 6 11 -13" className="tick" />
                    <text x="166" y="469" className="file-text">CV received</text>
                  </g>
                </g>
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
                    <path data-part="thread-a" pathLength={1} className="thread" d={`M344 ${l.y - 5}C400 ${l.y - 5} 400 ${PILL[i] + 26} 456 ${PILL[i] + 26}`} />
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
                <g data-part="button">
                <rect x="462" y="322" width="236" height="54" rx="27" className="yes" />
                <text x="580" y="355" textAnchor="middle" className="yes-text strong">Yes, introduce me</text>
                </g>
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
              {[0, 1].map((i) => <path key={i} data-part="ring" d={arch(GAP.x, GAP.y)} className="ring" opacity="0" />)}
              </g>
            </svg>
          </div>
      </div>
    </section>
  );
}
