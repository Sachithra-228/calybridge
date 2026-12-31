"use client";

import { useEffect, useRef } from "react";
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
  useEffect(() => {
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

const SPANS = 9;
/** Section edge made of a viaduct whose arches open one after another as you scroll. */
export function Viaduct({ from, to }: { from: string; to: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const holes = useRef<(SVGPathElement | null)[]>([]);
  const w = 1440 / SPANS;
  const hole = (i: number, open: number) => {
    const x0 = i * w + 13;
    const x1 = (i + 1) * w - 13;
    const r = (x1 - x0) / 2;
    const top = 150 - open * 122;
    return `M${x0} 152V${top + r * open}A${r} ${r * open} 0 0 1 ${x1} ${top + r * open}V152Z`;
  };
  useScroll(svg, (p) => {
    holes.current.forEach((el, i) => {
      const t = Math.min(1, Math.max(0, (p - 0.06 - i * 0.035) / 0.22));
      el?.setAttribute("d", hole(i, 0.3 + 0.7 * (1 - (1 - t) ** 3)));
    });
  });
  return (
    <svg ref={svg} className="divider viaduct" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice" style={{ background: from }} aria-hidden="true">
      <rect y="8" width="1440" height="143" fill={to} />
      {Array.from({ length: SPANS }, (_, i) => (
        <path key={i} ref={(el) => void (holes.current[i] = el)} d={hole(i, 1)} fill={from} />
      ))}
    </svg>
  );
}
