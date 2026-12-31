"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motionOn } from "@/components/motion";

/** True once most of the element is on screen. Without motion it is true from the start. */
function useSeen() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    if (!motionOn()) return;
    setSeen(false);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    }, { threshold: 0.8 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Person({ fill }: { fill: string }) {
  return <g fill={fill}><circle cy="-68" r="21" /><path d="M-36 0V-6A36 34 0 0 1 36 -6V0Z" /></g>;
}

const PODIUM = [
  { up: 70, place: 4, fill: "#6f9bbf" },
  { up: 190, place: 2, fill: "#28547f" },
  { up: 250, place: 1, fill: "#1f2a35" },
  { up: 130, place: 3, fill: "#3368a0" },
  { up: 30, place: 5, fill: "#4f80ac" },
];

/** A winners' podium that sinks until everyone stands on the same ground. */
function Level() {
  const [ref, seen] = useSeen();
  return (
    <div ref={ref} className={seen ? "level flat" : "level"}>
      <svg viewBox="0 0 560 420" aria-hidden="true">
        {PODIUM.map((p, i) => (
          <g key={p.place} transform={`translate(${72 + i * 104} 420)`}>
            <g className="riser" style={{ "--up": `${-p.up}px`, "--i": i } as CSSProperties}>
              <rect x="-52.500" y="0" width="105" height="420" fill="#fff" />
              <text y="52" textAnchor="middle" fontSize="38" fontWeight="800" fill="#6f9bbf">{p.place}</text>
              <Person fill={p.fill} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** A line of the draft the visitor can rewrite. The report follows. */
function Draft() {
  const [word, setWord] = useState("two");
  const changed = word.trim() !== "two";
  return (
    <div className="rewrite">
      <label>
        <span>The draft says</span>
        <span className="line">I planned rosters for <input value={word} maxLength={12} spellCheck={false} autoComplete="off" aria-label="Number of teams" onChange={(e) => setWord(e.target.value)} /> teams.</span>
      </label>
      <div className={changed ? "result changed" : "result"} aria-live="polite">
        <span>Your report</span>
        <p>Planned rosters for <b>{word.trim() || "…"}</b> teams.</p>
      </div>
      <p>{changed ? "Your word goes in, exactly as you wrote it." : "Is that wrong? Change the word yourself."}</p>
    </div>
  );
}

/** A report waits at a gate that only a person can lift. */
function Gate() {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "gate open" : "gate"}>
      <svg viewBox="0 0 560 300" aria-hidden="true">
        <path d="M0 236H560" stroke="#fff" strokeWidth="10" />
        <g transform="translate(66 236)">
          <rect x="-46" y="-104" width="92" height="84" rx="16" fill="#28547f" />
          <path d="M-26 -78H26M-26 -62H10M-26 -46H20" stroke="#a9c5dc" strokeWidth="7" strokeLinecap="round" />
          <path d="M-22 -20V0M22 -20V0" stroke="#28547f" strokeWidth="10" />
        </g>
        <g transform="translate(498 236)"><Person fill="#1f2a35" /></g>
        <g className="letter">
          <rect x="-32" y="-92" width="64" height="84" rx="7" fill="#fff" />
          <path d="M-18 -70H18M-18 -56H18M-18 -42H4" stroke="#6f9bbf" strokeWidth="6" strokeLinecap="round" />
          <g className="stamp"><circle cx="16" cy="-22" r="17" fill="#3368a0" /><path d="M8 -22L14 -16L24 -28" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
        </g>
        <g transform="translate(330 236)">
          <g className="bar"><rect x="-150" y="-70" width="160" height="16" rx="8" fill="#f2efe7" /><path d="M-128 -62H-104M-80 -62H-56M-32 -62H-12" stroke="#3368a0" strokeWidth="16" /></g>
          <rect x="-10" y="-92" width="20" height="92" rx="8" fill="#1f2a35" />
        </g>
        <g fontSize="19" fontWeight="600" textAnchor="middle" fill="#1f2a35">
          <text x="66" y="274">Software</text><text x="290" y="274">A consultant</text><text x="498" y="274">You</text>
        </g>
      </svg>
      <button className="button" type="button" onClick={() => setOpen(!open)}>{open ? "Send another" : "Be the consultant and sign it off"}</button>
    </div>
  );
}

const SCALES = [
  { from: "Quiet", to: "Outgoing", low: "You think best with some quiet", mid: "You move easily between people and quiet", high: "You think best out loud, with others" },
  { from: "Plan ahead", to: "Decide on the day", low: "and you like to know the plan.", mid: "and you plan just enough.", high: "and you enjoy a change of plan." },
];
const DOORS = ["Direct", "Transfer", "Bridge"];

/** Move the sliders as far as you like: the description changes, the doors do not. */
function Doors() {
  const [at, setAt] = useState([30, 60]);
  const say = SCALES.map((s, i) => (at[i] < 36 ? s.low : at[i] > 64 ? s.high : s.mid)).join(", ");
  return (
    <div className="open-doors">
      {SCALES.map((s, i) => (
        <label key={s.from}>
          <span>{s.from}</span><span>{s.to}</span>
          <input type="range" min="0" max="100" value={at[i]} aria-label={`${s.from} to ${s.to}`} onChange={(e) => setAt(at.map((v, k) => (k === i ? Number(e.target.value) : v)))} />
        </label>
      ))}
      <p aria-live="polite">{say}</p>
      <svg viewBox="0 0 560 210" aria-hidden="true">
        {DOORS.map((d, i) => (
          <g key={d} transform={`translate(${100 + i * 180} 172)`}>
            <path d="M-52 0V-96A52 52 0 0 1 52 -96V0Z" fill="#f2efe7" />
            <path d="M-52 0V-96A52 52 0 0 1 0 -148V0Z" fill="#c8dfdb" />
            <path d="M-52 0V-96A52 52 0 0 1 -30 -138.500L-74 -124V16Z" fill="#1f2a35" />
            <text y="32" textAnchor="middle" fontSize="19" fontWeight="600" fill="#fff">{d}</text>
          </g>
        ))}
      </svg>
      <p><b>Three directions, all still open.</b></p>
    </div>
  );
}

const VOWS: { title: string; text: string; show: ReactNode }[] = [
  { title: "No score, no ranking", text: "You will never be reduced to a percentage or compared with a colleague.", show: <Level /> },
  { title: "You check it first", text: "You read the draft and correct it before it becomes your report.", show: <Draft /> },
  { title: "A person signs it off", text: "Software helps read your CV. A consultant reviews every report before you receive it.", show: <Gate /> },
  { title: "Personality does not pick your career", text: "Your answers help you understand how you work. They never rule a direction in or out.", show: <Doors /> },
];

/** Four promises, each one something the visitor can see or try. */
export function Vows() {
  return (
    <section className="vows">
      <ol>
        {VOWS.map((v) => (
          <li key={v.title}>
            <div className="wrap">
              <div>
                <h2>{v.title}</h2>
                <p className="lead">{v.text}</p>
              </div>
              {v.show}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
