"use client";

import Link from "next/link";
import { useRef } from "react";
import { useScroll } from "@/components/motion";
import { TALK } from "@/lib";

/** The last word on each page. It arrives as an arch that opens to full width while you scroll, then runs into the footer. */
export function Closing({ from = "#fff", title = "Not sure what comes next? Start with a conversation." }: { from?: string; title?: string }) {
  const ref = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useScroll(ref, () => {
    const r = ref.current!.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.72)));
    const e = 1 - (1 - k) * (1 - k);
    const bow = Math.min(90, innerWidth * 0.07);
    const top = (bow + (innerWidth * 0.24 - bow) * (1 - e)).toFixed(1);
    sheet.current!.style.clipPath = `inset(0 ${(30 * (1 - e)).toFixed(2)}% 0 round 50% 50% 0 0 / ${top}px ${top}px 0 0)`;
    (sheet.current!.firstElementChild as HTMLElement).style.opacity = String(Math.min(1, Math.max(0, (e - 0.55) / 0.35)));
  });
  return (
    <section className="closing" ref={ref} style={{ background: from }}>
      <div ref={sheet}>
        <div className="wrap">
          <h2>{title}</h2>
          <Link className="button light" href={TALK}>Talk to us</Link>
        </div>
      </div>
    </section>
  );
}
