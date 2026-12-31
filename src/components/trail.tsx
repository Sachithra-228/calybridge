"use client";

import { useRef } from "react";
import { useScroll } from "@/components/motion";

/** Numbered steps joined by a line that fills as you read down. */
export function Trail({ steps }: { steps: { title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useScroll(ref, () => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const reach = Math.min(r.height, Math.max(0, innerHeight * 0.6 - r.top));
    el.style.setProperty("--reach", `${reach}px`);
    [...el.children].forEach((li) => li.classList.toggle("passed", (li as HTMLElement).offsetTop + 30 <= reach));
  });
  return (
    <ol className="trail" ref={ref}>
      {steps.map((s) => (
        <li key={s.title} className="passed">
          <h2>{s.title}</h2>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
