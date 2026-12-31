"use client";

import { useState } from "react";

const DIRECTIONS = [
  {
    band: "Direct",
    meaning: "Work this person could step into now",
    role: "Customer operations supervisor",
    evidence: ["“Led a team of 12 across two shifts”", "“Cut average call waiting time by a third”"],
    next: "Update the CV to lead with team results, then speak to two people already in the role.",
  },
  {
    band: "Transfer",
    meaning: "The same strengths in a different setting",
    role: "Training coordinator",
    evidence: ["“Trained 40 new starters over three years”", "“Wrote the team’s call handling guide”"],
    next: "Turn the call handling guide into a short portfolio piece to show at interviews.",
  },
  {
    band: "Bridge",
    meaning: "Reachable after some learning or practice",
    role: "Human resources officer",
    evidence: ["“Handled shift rosters and leave for the team”", "“Sat on interview panels for new agents”"],
    next: "Compare two part-time HR certificates and ask what employers accept.",
  },
];

export function Directions() {
  const [active, setActive] = useState(0);
  const item = DIRECTIONS[active];

  return (
    <div className="directions">
      <div className="direction-tabs" role="group" aria-label="Kinds of direction">
        {DIRECTIONS.map((d, i) => (
          <button key={d.band} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            <strong>{d.band}</strong>
            <span>{d.meaning}</span>
          </button>
        ))}
      </div>
      <article className="direction-card" aria-live="polite">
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
