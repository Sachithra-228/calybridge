"use client";

import { useRef } from "react";
import { useScroll } from "@/components/motion";

/** A statement whose words come up to full strength as it is scrolled through. */
export function FillText({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = children.split(" ");
  useScroll(ref, (p) => {
    const lit = ((p - 0.18) / 0.42) * words.length;
    ref.current?.querySelectorAll("span").forEach((s, i) => (s.style.opacity = String(Math.min(1, Math.max(0.18, lit - i)))));
  });
  return (
    <p className="fill-text" ref={ref}>
      {words.map((w, i) => (
        <span key={i}>{w} </span>
      ))}
    </p>
  );
}
