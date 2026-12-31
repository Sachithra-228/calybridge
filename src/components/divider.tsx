"use client";

import { useLayoutEffect, useRef } from "react";
import { motionOn, useScroll } from "@/components/motion";

/** Section edge that hangs like a bridge cable. It pulls tight as you scroll and leans towards the pointer. */
export function Curve({ from, to }: { from: string; to: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const state = useRef({ x: 720, sag: 190 });
  const draw = () => path.current?.setAttribute("d", `M0 0H1440Q${state.current.x.toFixed(1)} ${state.current.sag.toFixed(1)} 0 0Z`);

  useScroll(svg, (p) => {
    state.current.sag = 250 - 190 * p;
    draw();
  });
  useLayoutEffect(() => {
    if (!motionOn() || !matchMedia("(hover: hover)").matches) return;
    let target = 720;
    let frame = 0;
    const ease = () => {
      state.current.x += (target - state.current.x) * 0.08;
      draw();
      frame = Math.abs(target - state.current.x) > 1 ? requestAnimationFrame(ease) : 0;
    };
    const move = (e: PointerEvent) => {
      target = 360 + (e.clientX / innerWidth) * 720;
      const r = svg.current!.getBoundingClientRect();
      if (!frame && r.bottom > 0 && r.top < innerHeight) frame = requestAnimationFrame(ease);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <svg ref={svg} className="divider" viewBox="0 0 1440 130" preserveAspectRatio="none" style={{ background: to }} aria-hidden="true">
      <path ref={path} d="M0 0H1440Q720 190 0 0Z" fill={from} />
    </svg>
  );
}
