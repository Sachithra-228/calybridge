"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motionOn, useScroll } from "@/components/motion";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Cv() {
  return (
    <div className="sheet">
      <strong>Customer Service Team Leader</strong>
      <ul className="found-lines">
        {["Led a team of 12", "Trained 40 new starters", "Planned the weekly rosters"].map((l, i) => <li key={l} style={order(i)}>{l}</li>)}
      </ul>
      <p className="late">Three real strengths, already there.</p>
    </div>
  );
}

const ANSWERS = ["Talk to someone", "Write a list", "Step outside for a minute"];

function Question({ live }: { live: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="sheet">
      <strong>When a day goes wrong, what do you do first?</strong>
      <div className="answers">
        {ANSWERS.map((a, i) => (
          <button key={a} type="button" style={order(i)} aria-pressed={picked === i} tabIndex={live ? undefined : -1} onClick={() => setPicked(i)}>{a}</button>
        ))}
      </div>
      <p aria-live="polite">{picked === null ? "Try one." : "Good to know. No answer is wrong."}</p>
    </div>
  );
}

function Draft() {
  return (
    <div className="sheet">
      <strong>Your draft</strong>
      <p className="draft-line">
        You led a team of <del>2</del> <ins>12</ins> people and trained every new starter.
      </p>
      <p className="your-note">“It was twelve, not two.”</p>
      <p className="late">Put right.</p>
    </div>
  );
}

function Check() {
  return (
    <div className="sheet">
      <strong>Read by a consultant</strong>
      <ul className="ticks">
        {["Every reason is in the CV", "Nothing important is missing", "The first steps make sense"].map((l, i) => (
          <li key={l} style={order(i)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" pathLength={1} /></svg>
            {l}
          </li>
        ))}
      </ul>
      <svg className="signature" viewBox="0 0 220 60" aria-hidden="true">
        <path pathLength={1} d="M8 42C22 8 36 6 32 28S18 54 30 46S52 22 56 30S50 48 60 42S74 24 80 30S78 46 88 40S100 14 108 12S98 48 108 44S124 26 130 32S132 46 142 40C160 28 176 34 210 24" />
      </svg>
      <p>Signed off</p>
    </div>
  );
}

const PLAN: Record<number, string> = { 2: "Choose a direction", 9: "Speak to two people", 18: "Update your CV", 27: "Take the first step" };

function Plan() {
  return (
    <div className="sheet">
      <strong>Your next 30 days</strong>
      <div className="days" aria-hidden="true">
        {Array.from({ length: 30 }, (_, d) => <i key={d} className={PLAN[d] ? "key" : undefined} style={order(d)} />)}
      </div>
      <ul className="plan">
        {Object.entries(PLAN).map(([d, text], i) => <li key={d} style={order(i)}><b>Day {Number(d) + 1}</b> {text}</li>)}
      </ul>
    </div>
  );
}

const STEPS: { title: string; text: string; scene: (live: boolean) => ReactNode }[] = [
  { title: "Share your CV", text: "It does not need to be polished. We are looking for what you have really done: the people you led, the problems you solved, the things you learned.", scene: () => <Cv /> },
  { title: "Answer some questions", text: "They are about how you like to work. There are no right answers, and nothing you say can rule a direction out.", scene: (live) => <Question live={live} /> },
  { title: "Read your draft", text: "You see it before it is final. If something is wrong or missing, you say so and it is put right.", scene: () => <Draft /> },
  { title: "A consultant checks it", text: "A person reads every report from start to finish. Nothing reaches you on the word of software alone.", scene: () => <Check /> },
  { title: "Talk it through, then begin", text: "You sit down with an adviser, choose what feels right, and leave with a plan for the next 30 days.", scene: () => <Plan /> },
];

/** A walk along a stone viaduct. Scrolling moves you sideways; each arch shows one step, and the day breaks as you go. */
export function Walk() {
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const target = useRef(0);
  const at = useRef(-1);
  const frame = useRef(0);
  const [reached, setReached] = useState(STEPS.length);

  const draw = () => {
    const el = strip.current;
    const box = section.current;
    if (!el || !box) return;
    const w = el.parentElement!.clientWidth;
    el.style.transform = `translate3d(${(-(el.scrollWidth - w) * at.current).toFixed(1)}px, 0, 0)`;
    const near = box.getBoundingClientRect().top < innerHeight * 0.55;
    let n = 0;
    for (const li of el.children) {
      const arch = (li as HTMLElement).querySelector<HTMLElement>(".opening")!;
      const r = arch.getBoundingClientRect();
      const from = (r.left + r.width / 2) / w;
      arch.style.setProperty("--pan", `${((0.5 - from) * 70).toFixed(1)}px`);
      if (near && from < 0.8) n++;
    }
    setReached(n);
  };

  useScroll(
    section,
    (p) => {
      target.current = Math.min(1, Math.max(0, (p - 0.03) / 0.92));
      if (at.current < 0) at.current = target.current;
      const glide = () => {
        const gap = target.current - at.current;
        at.current = Math.abs(gap) < 0.0002 ? target.current : at.current + gap * 0.14;
        draw();
        frame.current = at.current === target.current ? 0 : requestAnimationFrame(glide);
      };
      frame.current ||= requestAnimationFrame(glide);
    },
    "pinned",
  );
  useLayoutEffect(() => {
    if (motionOn()) setReached(0);
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  return (
    <section className="walk" ref={section}>
      <div className="walk-stage">
        <ol ref={strip}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={i < reached ? "on" : undefined}>
              <div className="pier">
                <span aria-hidden="true">{i + 1}</span>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                {i === 0 && <small>What you see in the arches is an invented example.</small>}
              </div>
              <div className="opening">
                <svg className="view" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 70C90 20 170 30 260 70S440 120 600 40V260H0Z" opacity="0.45" />
                  <path d="M0 130C120 90 210 150 330 130S500 70 600 110V260H0Z" opacity="0.6" />
                  <path d="M0 200C140 150 260 220 380 196S540 160 600 180V260H0Z" />
                </svg>
                {s.scene(i < reached)}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
