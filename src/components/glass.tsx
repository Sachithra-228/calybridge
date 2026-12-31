"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motionOn } from "@/components/motion";

const COUNTS = [
  { label: "Invited", value: 40 },
  { label: "Started", value: 31 },
  { label: "Finished", value: 24 },
];

/** What the person sees. An invented example. */
function Papers() {
  return (
    <div className="papers">
      <div>
        <h3>My CV and answers</h3>
        <p>Trained 40 new starters over three years.</p>
        <p>I like to plan the day before it begins.</p>
        <h3>What I told my consultant</h3>
        <p>“I would like to stop working nights.”</p>
      </div>
      <div>
        <h3>My report</h3>
        <ul>
          <li><b>Direct</b> Customer operations supervisor</li>
          <li><b>Transfer</b> Training coordinator</li>
          <li><b>Bridge</b> Human resources officer</li>
        </ul>
        <p>My first step: speak to two people already in the role.</p>
      </div>
    </div>
  );
}

/** One report behind a pane of frosted glass. Drag the glass to move between what the company sees and what the person sees. */
export function Glass() {
  const frame = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState(100);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    // Slide the glass half open the first time it is seen, as an invitation to drag it
    if (!motionOn() || !matchMedia("(min-width: 861px)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setCut((c) => (c === 100 ? 50 : c));
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(frame.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div className="glass">
      <div className="switch" role="group" aria-label="Who is looking">
        <button type="button" aria-pressed={cut > 60} onClick={() => setCut(100)}>The company</button>
        <button type="button" aria-pressed={cut < 40} onClick={() => setCut(0)}>The person</button>
      </div>
      <div ref={frame} className={held ? "pane held" : "pane"} style={{ "--cut": `${cut}%` } as CSSProperties}>
        <div aria-hidden={cut > 95}><Papers /></div>
        <div className="frost" aria-hidden={cut < 5}>
          <div aria-hidden="true"><Papers /></div>
          <div className="papers">
            <div>
              <h3>What the company sees</h3>
              <dl>
                {COUNTS.map((c) => <div key={c.label}><dt>{c.label}</dt><dd>{c.value}</dd></div>)}
              </dl>
            </div>
            <div className="shut">
              <p>Totals only. No names, no CVs, no answers, no reports, and nothing said to a consultant.</p>
            </div>
          </div>
        </div>
        <i className="edge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6L3 12L9 18M15 6L21 12L15 18" /></svg></i>
        <input
          type="range" min="0" max="100" value={cut} aria-label="Slide the glass" aria-valuetext={cut > 60 ? "The company’s view" : cut < 40 ? "The person’s view" : "Half and half"}
          onChange={(e) => setCut(Number(e.target.value))} onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}
        />
      </div>
      <small>The numbers and the person are invented for this example.</small>
    </div>
  );
}
