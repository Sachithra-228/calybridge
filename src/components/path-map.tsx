"use client";

import { useEffect, useRef, useState } from "react";

const DONE = ["Led a team", "Trained new people", "Solved customer problems", "Kept records in order", "Planned schedules"];
const WAYS = ["Operations", "Training", "People and HR", "Project coordination", "Quality and compliance"];
const LINKS: [number, number][] = [
  [0, 0], [0, 2], [0, 3], [1, 1], [1, 2], [2, 0], [2, 4], [3, 2], [3, 4], [4, 0], [4, 3],
];

/** Hero illustration: choose what you have done, see which directions it opens. */
export function PathMap() {
  const [picked, setPicked] = useState<number[]>([1]);
  const [size, setSize] = useState({ w: 150, h: 380 });
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const on = (way: number) => LINKS.some(([d, w]) => w === way && picked.includes(d));
  const open = WAYS.filter((_, i) => on(i));
  const y = (i: number) => ((i + 0.5) / 5) * size.h;
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <div className="path-map">
      <p className="path-title">What have you done? Choose a few.</p>
      <div className="path-grid">
        <ul className="done">
          {DONE.map((d, i) => (
            <li key={d}>
              <button type="button" aria-pressed={picked.includes(i)} onClick={() => toggle(i)}>{d}</button>
            </li>
          ))}
        </ul>
        <div className="links" ref={box} aria-hidden="true">
          <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
            {LINKS.map(([d, w]) => (
              <path
                key={`${d}-${w}`}
                pathLength={1}
                className={picked.includes(d) ? "on" : undefined}
                d={`M0 ${y(d)}C${size.w * 0.55} ${y(d)} ${size.w * 0.45} ${y(w)} ${size.w} ${y(w)}`}
              />
            ))}
          </svg>
        </div>
        <ul className="ways">
          {WAYS.map((w, i) => (
            <li key={w} className={on(i) ? "on" : undefined}>{w}</li>
          ))}
        </ul>
      </div>
      <p className="path-result" aria-live="polite">
        {open.length ? `This could open: ${open.join(", ").toLowerCase().replace("hr", "HR")}.` : "Choose something on the left to see where it can lead."}
        <small>A simple illustration. A real report looks at much more.</small>
      </p>
    </div>
  );
}
