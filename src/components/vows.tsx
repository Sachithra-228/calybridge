"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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
    }, { threshold: 0.5 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

const Person = ({ fill, transform }: { fill: string; transform?: string }) => (
  <g fill={fill} transform={transform}><circle cy="-68" r="21" /><path d="M-36 0V-6A36 34 0 0 1 36 -6V0Z" /></g>
);

const PODIUM = [
  { up: 36, place: 4, fill: "#4f80ac" },
  { up: 72, place: 2, fill: "#28547f" },
  { up: 100, place: 1, fill: "#1f2a35" },
  { up: 54, place: 3, fill: "#3368a0" },
  { up: 14, place: 5, fill: "#6f9bbf" },
];

/** A winners' podium as wide as the screen. It sinks until everyone stands on the same ground. */
function Level() {
  const [ref, seen] = useSeen();
  return (
    <>
      <div className="wrap vow-top">
        <h2>No score, no ranking</h2>
        <p>You will never be reduced to a percentage or compared with a colleague.</p>
      </div>
      <div ref={ref} className={seen ? "podium flat" : "podium"} aria-hidden="true">
        {PODIUM.map((p, i) => (
          <div key={p.place} style={{ "--up": p.up, "--i": i } as CSSProperties}>
            <svg viewBox="-40 -92 80 92"><Person fill={p.fill} /></svg>
            <b>{p.place}</b>
          </div>
        ))}
      </div>
    </>
  );
}

/** A line of the draft the visitor can rewrite. The printed report follows. */
function Draft() {
  const [word, setWord] = useState("two");
  const changed = word.trim() !== "two";
  return (
    <>
      <div className="wrap vow-top">
        <h2>You check it first</h2>
        <p>You read the draft and correct it before it becomes your report. Try it: change the word.</p>
      </div>
      <label className="wrap rewrite">
        I planned rosters for{" "}
        <input value={word} maxLength={9} size={Math.max(3, word.length)} spellCheck={false} autoComplete="off" aria-label="Number of teams" onChange={(e) => setWord(e.target.value)} />{" "}
        teams.
      </label>
      <div className={changed ? "print changed" : "print"} aria-live="polite">
        <div className="wrap">
          <span>Your report</span>
          <p>Planned rosters for <b key={word}>{word.trim() || "…"}</b> teams.</p>
          <span>{changed ? "Your word went in, exactly as you wrote it." : "It says what the draft says, until you correct it."}</span>
        </div>
      </div>
    </>
  );
}

/** A report waits at a gate that only a person can lift. Lifting it brings the morning. */
function Gate() {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "gate open" : "gate"}>
      <div className="gate-sky" aria-hidden="true">
        <i />
        <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
          <path d="M0 150C140 60 260 90 420 150S720 200 880 120S1100 60 1200 110V300H0Z" opacity="0.55" />
          <path d="M0 220C180 160 330 220 520 205S860 150 1000 190S1150 210 1200 200V300H0Z" />
        </svg>
      </div>
      <div className="wrap vow-top">
        <h2>A person signs it off</h2>
        <div>
          <p>Software helps read your CV. A consultant reviews every report before you receive it.</p>
          <button className="button" type="button" onClick={() => setOpen(!open)}>{open ? "Send another" : "Be the consultant"}</button>
        </div>
      </div>
      <svg className="gate-road" viewBox="0 0 1000 340" aria-hidden="true">
        <g transform="translate(110 290) scale(1.5)">
          <rect x="-46" y="-104" width="92" height="84" rx="16" fill="#1c3d5d" />
          <path d="M-26 -78H26M-26 -62H10M-26 -46H20" stroke="#a9c5dc" strokeWidth="7" strokeLinecap="round" />
          <path d="M-22 -20V0M22 -20V0" stroke="#1c3d5d" strokeWidth="10" />
        </g>
        <Person fill="#1f2a35" transform="translate(655 290) scale(1.45)" />
        <Person fill="#f2efe7" transform="translate(915 290) scale(1.45)" />
        <g className="letter">
          <rect x="-48" y="-138" width="96" height="126" rx="9" fill="#fff" />
          <path d="M-28 -108H28M-28 -88H28M-28 -68H8" stroke="#6f9bbf" strokeWidth="8" strokeLinecap="round" />
          <g className="stamp"><circle cx="24" cy="-34" r="25" fill="#3368a0" /><path d="M12 -34L21 -25L36 -43" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>
        </g>
        <g transform="translate(560 290)">
          <g className="bar"><rect x="-236" y="-112" width="250" height="24" rx="12" fill="#f2efe7" /><path d="M-206 -100H-170M-134 -100H-98M-62 -100H-26" stroke="#3368a0" strokeWidth="24" /></g>
          <rect x="-15" y="-140" width="30" height="140" rx="10" fill="#1f2a35" />
        </g>
      </svg>
      <div className="gate-names" aria-hidden="true"><span>Software</span><span>A consultant</span><span>You</span></div>
    </div>
  );
}

const SCALES = [
  { from: "Quiet", to: "Outgoing", low: "You think best with some quiet", mid: "You move easily between people and quiet", high: "You think best out loud, with others" },
  { from: "Plan ahead", to: "Decide on the day", low: "and you like to know the plan.", mid: "and you plan just enough.", high: "and you enjoy a change of plan." },
];
const swell = (top: number, high: number, n: number) => {
  const w = 1200 / n;
  let d = `M0 ${top}`;
  for (let i = 0; i < n; i++) d += `q${w / 4} ${-high} ${w / 2} 0t${w / 2} 0`;
  return `${d}V200H0Z`;
};

/** The sliders change the hour and the sea. The three doors stay open whatever you do. */
function Doors() {
  const [at, setAt] = useState([25, 40]);
  const say = SCALES.map((s, i) => (at[i] < 36 ? s.low : at[i] > 64 ? s.high : s.mid)).join(", ");
  const rough = 2 + at[1] * 0.42;
  return (
    <div className="doors-scene" style={{ "--day": `${at[0]}%`, "--sun": at[0] / 100 } as CSSProperties}>
      <i className="doors-sun" aria-hidden="true" />
      <div className="wrap vow-top">
        <h2>Personality does not pick your career</h2>
        <div>
          <p>Your answers help you understand how you work. They never rule a direction in or out. Move these and watch the doors.</p>
          {SCALES.map((s, i) => (
            <label key={s.from}>
              <span>{s.from}</span><span>{s.to}</span>
              <input type="range" min="0" max="100" value={at[i]} aria-label={`${s.from} to ${s.to}`} onChange={(e) => setAt(at.map((v, k) => (k === i ? Number(e.target.value) : v)))} />
            </label>
          ))}
          <p aria-live="polite"><b>{say}</b></p>
        </div>
      </div>
      <div className="doors-sea" aria-hidden="true">
        <svg className="swell" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d={swell(50, rough, 3)} fill="#4f80ac" /></svg>
        <svg className="doors-row" viewBox="0 0 1200 400">
          <defs><linearGradient id="vow-beam" x2="0" y2="1"><stop stopColor="#f2efe7" stopOpacity="0.6" /><stop offset="1" stopColor="#f2efe7" stopOpacity="0" /></linearGradient></defs>
          {["Direct", "Transfer", "Bridge"].map((d, i) => (
            <g key={d} transform={`translate(${210 + i * 390} 300)`}>
              <path d="M-86 0H86L130 100H-130Z" fill="url(#vow-beam)" />
              <path d="M-108 6V-170A108 108 0 0 1 108 -170V6Z" fill="#fbf9f3" />
              <path d="M-80 0V-168A80 80 0 0 1 80 -168V0Z" fill="#cfc8b6" />
              <path d="M-62 0V-166A62 62 0 0 1 62 -166V0Z" fill="#fff6dc" />
              <path d="M-80 0V-168A80 80 0 0 1 -66 -213L-128 -190V26Z" fill="#1c3d5d" />
              <text y="-80" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1f2a35">{d}</text>
            </g>
          ))}
        </svg>
        <svg className="swell near" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d={swell(60, rough * 1.3, 4)} fill="#28547f" /></svg>
        <div className="doors-names"><span>Direct</span><span>Transfer</span><span>Bridge</span></div>
      </div>
    </div>
  );
}

/** Four promises. Each fills the screen, and three of them can be tried. */
export function Vows() {
  return (
    <section className="vows">
      <ol>
        <li><Level /></li>
        <li><Draft /></li>
        <li><Gate /></li>
        <li><Doors /></li>
      </ol>
    </section>
  );
}
