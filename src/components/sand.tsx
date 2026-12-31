"use client";

import { useEffect, useRef } from "react";

const SAND = "#ebe5d6";

/** A raked sand garden. Three rising arches are raked into it, and the pointer draws through the sand like a hand. */
export function Sand() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const box = canvas.parentElement!;
    const c = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    /** One groove: a dark line with a light lip beside it. */
    const groove = (path: Path2D, strength = 1) => {
      c.lineWidth = 2.4;
      c.strokeStyle = `rgba(150, 132, 98, ${0.34 * strength})`;
      c.stroke(path);
      c.save();
      c.translate(0, 2.4);
      c.strokeStyle = `rgba(255, 255, 255, ${0.85 * strength})`;
      c.stroke(path);
      c.restore();
    };
    const rake = () => {
      const ratio = Math.min(2, devicePixelRatio);
      // The section has no size while the page is being swapped out
      if (!box.clientWidth || !box.clientHeight) return;
      if (box.clientWidth === w && Math.abs(box.clientHeight - h) < 2) return;
      w = box.clientWidth;
      h = box.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.lineCap = "round";
      c.fillStyle = SAND;
      c.fillRect(0, 0, w, h);
      for (let y = 8; y < h; y += 15) {
        const p = new Path2D();
        p.moveTo(0, y);
        for (let x = 0; x <= w + 40; x += 40) p.lineTo(x, y + Math.sin(x / 210 + y / 170) * 7);
        groove(p, 0.75);
      }
      const slim = w < 861;
      const unit = slim ? w / 6.6 : Math.min(w / 13, h / 5);
      const base = h + 4;
      const start = slim ? w * 0.06 : w * 0.54;
      const arches = [
        { x: start + unit * 0.45, r: unit * 0.55, up: unit * 0.35 },
        { x: start + unit * 2.15, r: unit * 0.75, up: unit * 0.9 },
        { x: start + unit * 4.3, r: unit * 0.95, up: unit * 1.6 },
      ];
      arches.forEach(({ x, r, up }) => {
        const arch = (q: number) => {
          const p = new Path2D();
          p.moveTo(x - q, base);
          p.lineTo(x - q, base - up);
          p.arc(x, base - up, q, Math.PI, 0);
          p.lineTo(x + q, base);
          return p;
        };
        c.fillStyle = SAND;
        c.fill(arch(r + unit * 0.38));
        for (let q = r + unit * 0.34; q > r + 2; q -= 13) groove(arch(q));
        c.fillStyle = "#3368a0";
        c.fill(arch(r - 6));
        c.fillStyle = "#28547f";
        c.fill(arch(r - 6 - unit * 0.24));
      });
      const last = arches[2];
      const y = base - last.up - last.r - unit * 0.5;
      const ring = (q: number) => { const p = new Path2D(); p.arc(last.x, y, q, 0, Math.PI * 2); return p; };
      c.fillStyle = SAND;
      c.fill(ring(unit * 0.32 + 30));
      for (let q = unit * 0.32 + 26; q > unit * 0.32 + 4; q -= 11) groove(ring(q));
      c.fillStyle = "#28547f";
      c.fill(ring(unit * 0.32));
    };
    rake();

    let from: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const to = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!from) { from = to; return; }
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const far = Math.hypot(dx, dy);
      if (far < 9) return;
      // Five fingers, side by side across the direction of travel
      for (let i = -2; i <= 2; i++) {
        const ox = (-dy / far) * i * 9;
        const oy = (dx / far) * i * 9;
        const p = new Path2D();
        p.moveTo(from.x + ox, from.y + oy);
        p.lineTo(to.x + ox, to.y + oy);
        c.lineWidth = 9.5;
        c.strokeStyle = SAND;
        c.stroke(p);
        groove(p);
      }
      from = to;
    };
    const leave = () => (from = null);
    const ro = new ResizeObserver(rake);
    ro.observe(box);
    box.addEventListener("pointermove", move, { passive: true });
    box.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
