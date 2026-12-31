"use client";

import { geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { useLayoutEffect, useRef, useState } from "react";
import { motionOn, useScroll } from "@/components/motion";

type Point = [number, number];
const HOME: Point = [79.86, 6.93];
const TOWNS: { name: string; at: Point; left?: boolean }[] = [
  { name: "Colombo", at: HOME, left: true },
  { name: "Jaffna", at: [80.02, 9.67], left: true },
  { name: "Kandy", at: [80.64, 7.29] },
  { name: "Galle", at: [80.22, 6.05], left: true },
];
const PLACES: { name: string; at: Point; left?: boolean }[] = [
  { name: "Dubai", at: [55.3, 25.2], left: true },
  { name: "Singapore", at: [103.8, 1.35] },
  { name: "London", at: [-0.1, 51.5] },
  { name: "Tokyo", at: [139.7, 35.7] },
  { name: "Melbourne", at: [145, -37.8], left: true },
];
const ROUTES = PLACES.map((p) => geoInterpolate(HOME, p.at));
const FIELDS = ["Banking", "Hospitality", "Technology", "Health care", "Education", "Manufacturing", "Retail", "Logistics"];
const MODES = [
  { name: "On site", text: "You go where the work is." },
  { name: "Hybrid", text: "Some days there, some days at home." },
  { name: "Online", text: "The work comes to you, wherever you are." },
];
// The CalyBridge mark: each arch as left, right, springing line, foot, stroke, colour
const ARCHES = [
  [26, 74, 185.5, 208.5, 19, "#94b6cc"],
  [74, 138, 159, 207, 22, "#c8dfdb"],
  [138, 222, 129, 205, 26, "#f2efe7"],
] as const;
const END = 5.6;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const RAD = Math.PI / 180;

/** Pinned scene: a globe that opens out from Sri Lanka, then becomes the logo and leads into the next section. */
export function World() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(0);
  const mode = useRef(0);
  const redraw = useRef(() => {});
  const [now, setNow] = useState(0);
  const [field, setField] = useState(-1);
  const [picked, setPicked] = useState(0);
  const third = useRef(-1);

  const pick = (i: number) => {
    mode.current = i;
    setPicked(i);
    redraw.current();
  };

  useScroll(
    section,
    (raw) => {
      const t = raw * END;
      target.current = t;
      const el = section.current!;
      el.classList.toggle("night", raw > 0.004 && t < 5.12);
      el.classList.toggle("through", t > 4.68);
      setNow(clamp(Math.floor(t), 0, 4));
      setField(clamp(Math.floor((t - 2.08) * 9.4), -1, FIELDS.length - 1));
      // Scrolling steps through the three ways of working; a click holds until the next step.
      const step = t < 3 || t >= 4 ? -1 : Math.floor((t - 3) * 3);
      if (step !== third.current) {
        third.current = step;
        if (step >= 0) pick(step);
      }
    },
    "pinned",
  );

  useLayoutEffect(() => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    const moving = motionOn();
    const font = getComputedStyle(c).fontFamily;
    let world: { land: GeoPermissibleObjects; home: GeoPermissibleObjects } | null = null;
    let w = 0;
    let h = 0;
    let t = moving ? target.current : 1.98;
    let turn = 0;
    let grabbed: number | null = null;
    let frame = 0;
    let seen = false;

    const draw = (time: number) => {
      if (!w || !world) return;
      const seg = (from: number, length: number) => smooth(clamp((t - from) / length));
      const narrow = w <= 960;
      const last = seg(4, 0.5);

      // Where the globe sits, and how close we are to it
      const near = seg(0.08, 0.5) * (1 - seg(1.02, 0.6));
      const base = narrow ? Math.min(w * 0.42, h * 0.27) : Math.min(h * 0.43, w * 0.27);
      const m = Math.min((h * 0.56) / 224, (w * 0.62) / 252);
      const left = w / 2 - 126 * m;
      const top = h * 0.44 - 112 * m;
      const cx = mix(narrow ? w / 2 : w * 0.7, left + 180 * m, last);
      const cy = mix(narrow ? h - base - 22 : h * 0.5, top + 43 * m, last);
      const R = mix(base * Math.pow(narrow ? 15 : 12, near), 20 * m, last);
      const lon = mix(84, 80.6, near) + turn * (1 - near) + seg(2, 2) * 6;
      const lat = mix(13, 7.7, near);

      g.clearRect(0, 0, w, h);
      g.save();

      // The last move goes through the tallest arch of the logo
      const through = clamp((t - 4.68) / 0.46);
      if (through > 0) {
        const s = Math.exp(through * through * Math.log((Math.max(w, h) / (58 * m)) * 3.2));
        const ox = left + 180 * m;
        const oy = top + 160 * m;
        g.translate(mix(ox, w / 2, through), mix(oy, h / 2, through));
        g.scale(s, s);
        g.translate(-ox, -oy);
      }

      const flat = geoOrthographic().rotate([-lon, -lat]).scale(R).translate([cx, cy]).precision(0.4);
      if (through === 0) flat.clipExtent([[-20, -20], [w + 20, h + 20]]);
      const path = geoPath(flat, g);
      const disc = () => {
        g.beginPath();
        g.arc(cx, cy, R, 0, Math.PI * 2);
      };

      if (last < 1) {
        const light = g.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.12);
        light.addColorStop(0, "rgba(200,223,219,.2)");
        light.addColorStop(1, "rgba(200,223,219,0)");
        g.globalAlpha = (1 - near) * (1 - last);
        g.fillStyle = light;
        g.beginPath();
        g.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
        const sea = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
        sea.addColorStop(0, "#4a80b5");
        sea.addColorStop(1, "#2f6197");
        disc();
        g.fillStyle = sea;
        g.fill();
        g.globalAlpha = 1 - last;
        g.beginPath();
        path(geoGraticule10());
        g.strokeStyle = "rgba(255,255,255,.1)";
        g.lineWidth = 1;
        g.stroke();
        g.beginPath();
        path(world.land);
        g.fillStyle = "#8fb3cf";
        g.fill();
        g.beginPath();
        path(world.home);
        g.fillStyle = "#f2efe7";
        g.fill();
        g.globalAlpha = 1;
      }

      const spot = ([a, b]: Point | number[], lift = 1) => {
        const d = (a - lon) * RAD;
        const f = b * RAD;
        const f0 = lat * RAD;
        const x = Math.cos(f) * Math.sin(d) * lift;
        const y = (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(d)) * lift;
        const z = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(d);
        return { x: cx + x * R, y: cy - y * R, on: z > 0 || Math.hypot(x, y) > 1 };
      };
      const label = (text: string, x: number, y: number, toLeft: boolean, ink: string, halo: string) => {
        g.font = `700 ${narrow ? 14 : 17}px ${font}`;
        g.textAlign = toLeft ? "right" : "left";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.lineWidth = 5;
        g.strokeStyle = halo;
        g.strokeText(text, x + (toLeft ? -12 : 12), y);
        g.fillStyle = ink;
        g.fillText(text, x + (toLeft ? -12 : 12), y);
      };
      const dot = (x: number, y: number, r: number, color: string) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fillStyle = color;
        g.fill();
      };

      // Close to home: the towns
      const close = clamp((near - 0.8) / 0.2);
      if (close > 0) {
        g.globalAlpha = close;
        for (const p of TOWNS) {
          const s = spot(p.at);
          dot(s.x, s.y, 5.5, "#28547f");
          if (p.left) label(p.name, s.x, s.y, true, "#fff", "#2f6197");
          else label(p.name, s.x, s.y, false, "#1f2a35", "#f2efe7");
        }
        g.globalAlpha = 1;
      }

      // Further away: one bridge to each place
      const routes = 1 - seg(3.95, 0.2);
      if (t > 1.4 && routes > 0) {
        const how = t > 3 ? mode.current : 0;
        const working = seg(2.95, 0.15);
        g.globalAlpha = routes;
        ROUTES.forEach((at, i) => {
          const grown = seg(1.45 + i * 0.07, 0.35);
          if (!grown) return;
          const lift = (u: number) => 1 + 0.2 * Math.sin(Math.PI * u);
          g.beginPath();
          let pen = false;
          for (let k = 0; k <= 48; k++) {
            const u = (k / 48) * grown;
            const s = spot(at(u), lift(u));
            if (!s.on) pen = false;
            else if (pen) g.lineTo(s.x, s.y);
            else {
              g.moveTo(s.x, s.y);
              pen = true;
            }
          }
          g.strokeStyle = "#f2efe7";
          g.lineWidth = 3;
          g.lineCap = "round";
          if (working && how === 2) {
            g.setLineDash([2, 9]);
            g.lineDashOffset = time * 0.02;
          }
          g.stroke();
          g.setLineDash([]);
          if (grown > 0.96) {
            const s = spot(PLACES[i].at);
            if (s.on) {
              dot(s.x, s.y, 5, "#f2efe7");
              label(PLACES[i].name, s.x, s.y, !!PLACES[i].left, "#fff", "#2f6197");
            }
          }
          if (working && how < 2) {
            const beat = (time / 2600 + i * 0.17) % 1;
            const u = how === 0 ? smooth(clamp(beat * 1.5)) : 0.5 - 0.5 * Math.cos(beat * Math.PI * 2);
            const s = spot(at(u), lift(u));
            if (s.on) {
              dot(s.x, s.y, 9, "#28547f");
              dot(s.x, s.y, 6.5, "#fff");
            }
          }
        });
        const s = spot(HOME);
        if (working && how === 2) {
          for (let k = 0; k < 3; k++) {
            const beat = (time / 2600 + k / 3) % 1;
            g.globalAlpha = routes * (1 - beat);
            g.beginPath();
            g.arc(s.x, s.y, 8 + beat * 46, 0, Math.PI * 2);
            g.strokeStyle = "#fff";
            g.lineWidth = 2.5;
            g.stroke();
          }
          g.globalAlpha = routes;
        }
        dot(s.x, s.y, 8, "#28547f");
        dot(s.x, s.y, 5.5, "#fff");
        g.globalAlpha = 1;
      }

      // Keep the words readable while the map fills the stage
      if (near > 0) {
        const veil = narrow ? g.createLinearGradient(0, 0, 0, h * 0.5) : g.createLinearGradient(0, 0, w * 0.56, 0);
        veil.addColorStop(0, "rgba(40,84,127,.97)");
        veil.addColorStop(0.55, "rgba(40,84,127,.85)");
        veil.addColorStop(1, "rgba(40,84,127,0)");
        g.globalAlpha = clamp(near * 3);
        g.fillStyle = veil;
        g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
      }

      // The globe has become the head; the arches rise beside it
      if (last > 0) {
        g.globalAlpha = last;
        disc();
        g.fillStyle = "#f2efe7";
        g.fill();
        g.globalAlpha = 1;
        g.save();
        g.translate(left, top);
        g.scale(m, m);
        if (through > 0) {
          g.beginPath();
          g.moveTo(150, 212);
          g.lineTo(150, 129);
          g.arc(180, 129, 30, Math.PI, 0);
          g.lineTo(210, 212);
          g.closePath();
          g.globalAlpha = clamp(through * 5);
          g.fillStyle = "#f2efe7";
          g.fill();
          g.globalAlpha = 1;
        }
        ARCHES.forEach(([x0, x1, y, foot, stroke, color], i) => {
          const p = seg(4.18 + i * 0.09, 0.26);
          if (p < 0.01) return;
          const r = (x1 - x0) / 2;
          const length = (foot - y) * 2 + Math.PI * r;
          g.beginPath();
          g.moveTo(x0, foot);
          g.lineTo(x0, y);
          g.arc(x0 + r, y, r, Math.PI, 0);
          g.lineTo(x1, foot);
          g.setLineDash(p < 1 ? [length * p, length * 2] : []);
          g.strokeStyle = color;
          g.lineWidth = stroke;
          g.lineCap = "round";
          g.stroke();
        });
        g.setLineDash([]);
        g.restore();
      }
      g.restore();
      if (through >= 1) {
        g.fillStyle = "#f2efe7";
        g.fillRect(0, 0, w, h);
      }
    };

    const loop = (time: number) => {
      t += (target.current - t) * 0.16;
      if (Math.abs(target.current - t) < 0.0005) t = target.current;
      if (grabbed === null) turn *= 0.985;
      draw(time);
      frame = seen ? requestAnimationFrame(loop) : 0;
    };
    const size = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * ratio;
      c.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    };
    redraw.current = () => {
      if (moving) return;
      t = 3.5;
      draw(700);
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && moving && !frame) {
        t = target.current;
        frame = requestAnimationFrame(loop);
      }
    });
    io.observe(c);
    let gone = false;
    fetch("/world.json")
      .then((r) => r.json())
      .then((d) => {
        if (gone) return;
        world = d;
        c.classList.add("ready");
        size();
      })
      .catch(() => {});

    const down = (e: PointerEvent) => {
      if (!moving) return;
      grabbed = e.clientX;
      c.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (grabbed === null) return;
      turn = clamp(turn - (e.clientX - grabbed) * 0.25, -75, 75);
      grabbed = e.clientX;
    };
    const up = () => (grabbed = null);
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    return () => {
      gone = true;
      seen = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
  }, []);

  const step = (i: number) => (i === now ? "now" : undefined);
  return (
    <section className="world" ref={section} aria-label="Where CalyBridge looks">
      <div className="world-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <ol>
          <li className={step(0)}>
            <h2>We start at home.</h2>
            <p>Across Sri Lanka first, close to the people you know.</p>
          </li>
          <li className={step(1)}>
            <h2>Then we look further.</h2>
            <p>The right place may be in another country. We look there too.</p>
          </li>
          <li className={step(2)}>
            <h2>In every kind of work.</h2>
            <ul className="fields">
              {FIELDS.map((f, i) => <li key={f} className={i <= field ? "on" : undefined}>{f}</li>)}
            </ul>
          </li>
          <li className={step(3)}>
            <h2>And in the way that suits your life.</h2>
            <div className="modes" role="group" aria-label="Way of working">
              {MODES.map((o, i) => (
                <button key={o.name} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>{o.name}</button>
              ))}
            </div>
            <p aria-live="polite">{MODES[picked].text}</p>
          </li>
          <li className={`world-last ${step(4) ?? ""}`}>
            <h2>Wherever it is, there is a way across.</h2>
          </li>
        </ol>
      </div>
    </section>
  );
}
