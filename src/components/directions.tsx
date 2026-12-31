"use client";

import { useState } from "react";

const DIRECTIONS = [
  {
    band: "Direct",
    gap: 60,
    meaning: "Work this person could step into now",
    role: "Customer operations supervisor",
    evidence: ["“Led a team of 12 across two shifts”", "“Cut average call waiting time by a third”"],
    next: "Update the CV to lead with team results, then speak to two people already in the role.",
  },
  {
    band: "Transfer",
    gap: 150,
    meaning: "The same strengths in a different setting",
    role: "Training coordinator",
    evidence: ["“Trained 40 new starters over three years”", "“Wrote the team’s call handling guide”"],
    next: "Turn the call handling guide into a short portfolio piece to show at interviews.",
  },
  {
    band: "Bridge",
    gap: 270,
    meaning: "Reachable after some learning or practice",
    role: "Human resources officer",
    evidence: ["“Handled shift rosters and leave for the team”", "“Sat on interview panels for new agents”"],
    next: "Compare two part-time HR certificates and ask what employers accept.",
  },
];

/** The further the move, the wider the gap the bridge has to span. */
function Gap({ width }: { width: number }) {
  const a = 230 - width / 2;
  const b = 230 + width / 2;
  return (
    <svg className="gap" viewBox="0 0 460 96" aria-hidden="true">
      <path d={`M0 50H${a - 10}Q${a} 50 ${a} 60V96H0Z`} fill="#c8dfdb" />
      <path d={`M460 50H${b + 10}Q${b} 50 ${b} 60V96H460Z`} fill="#c8dfdb" />
      <path className="span" pathLength={1} d={`M${a - 16} 50Q230 ${50 - width * 0.26} ${b + 16} 50`} fill="none" stroke="#3368a0" strokeWidth="11" strokeLinecap="round" />
    </svg>
  );
}

export function Directions() {
  const [active, setActive] = useState(0);
  const item = DIRECTIONS[active];

  return (
    <div className="directions" aria-live="polite">
      <div className="direction-tabs" role="group" aria-label="Kinds of direction">
        {DIRECTIONS.map((d, i) => (
          <button key={d.band} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            <strong>{d.band}</strong>
            <span>{d.meaning}</span>
          </button>
        ))}
      </div>
      <article className="direction-card" key={item.band}>
        <Gap width={item.gap} />
        <h3>{item.role}</h3>
        <p className="label">Why this fits, in their own words</p>
        <ul>
          {item.evidence.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        <p className="label">A first step</p>
        <p>{item.next}</p>
      </article>
    </div>
  );
}
