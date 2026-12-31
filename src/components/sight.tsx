"use client";

import { useState } from "react";

const ROWS = [
  { text: "How many people were invited", company: true },
  { text: "How many have started", company: true },
  { text: "How many have finished", company: true },
  { text: "Anyone’s CV or answers", company: false },
  { text: "Anyone’s report or directions", company: false },
  { text: "What was said to a consultant", company: false },
];

/** Switch between the two points of view to see what each side can open. */
export function Sight() {
  const [company, setCompany] = useState(true);
  return (
    <div className="sight">
      <div className="switch" role="group" aria-label="Who is looking">
        <button type="button" aria-pressed={company} onClick={() => setCompany(true)}>The company</button>
        <button type="button" aria-pressed={!company} onClick={() => setCompany(false)}>The person</button>
      </div>
      <ul aria-live="polite">
        {ROWS.map((r) => {
          const open = company ? r.company : !r.company;
          return (
            <li key={r.text} className={open ? "open" : undefined}>
              <span>{r.text}</span>
              <b>{open ? "Can see" : "Cannot see"}</b>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
