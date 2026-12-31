"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DIRECTIONS } from "@/components/example";
import { motionOn, useGlide } from "@/components/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const n1 = (v: number) => v.toFixed(1);

/* The scene is a line of worlds along z. Each ends in a doorway, and the next world is drawn inside that doorway. */
const EYE = 2.3;
const WALL = 1.2; // thickness of a doorway
const START = -4.5;
const FIRST = 4.8;
const STEP = 4.2;

const WORLDS = (() => {
  let base = 0;
  return DIRECTIONS.map((d) => {
    const stones = [...d.has.map((text) => ({ text, own: true })), ...d.needs.map((text) => ({ text, own: false }))].map((s, i) => ({
      ...s,
      z: base + FIRST + i * STEP,
      x: i % 2 ? 0.55 : -0.55,
    }));
    const door = base + FIRST + stones.length * STEP + 2;
    const world = { base, stones, door, end: door + WALL };
    base = world.end;
    return world;
  });
})();
const RUN = 0.9; // share of the scroll used for walking; the report rises during the rest
const END = WORLDS[WORLDS.length - 1].end - 0.1;

const LOOK = [
  { sky: ["#c8dfdb", "#f4f6f1"], water: ["#dcebe8", "#6fa3b5"], hills: ["#b3d0d1", "#8fb9c1"], sun: "#ffffff" },
  { sky: ["#28547f", "#a9c5dc"], water: ["#9dbdd6", "#23496f"], hills: ["#7ea6c6", "#4f80ac"], sun: "#f2efe7" },
  { sky: ["#0c1b2b", "#2f6093"], water: ["#3b6d9f", "#0c1b2b"], hills: ["#24507b", "#183753"], sun: "#c8dfdb" },
];
/** Stones are slimmer and taller on phones, so their text still fits. */
const shape = (narrow: boolean) => (narrow ? { width: 2.3, height: 0.92, size: 0.2 } : { width: 4, height: 0.76, size: 0.26 });
const HILLS = [
  "M-1 0V.5C-.8 .95-.66 .8-.5 .52S-.2 .2 0 .3S.3 .9 .5 1S.84 .5 1 .66V0Z",
  "M-1 0V.34C-.84 .2-.7 .3-.5 .5S-.2 .1 0 .08S.34 .3 .52 .26S.84 .66 1 .46V0Z",
];
const STARS = [[0.06, 0.2], [0.13, 0.52], [0.2, 0.1], [0.27, 0.36], [0.34, 0.62], [0.42, 0.14], [0.55, 0.3], [0.6, 0.08], [0.66, 0.5], [0.72, 0.22], [0.8, 0.4], [0.86, 0.12], [0.92, 0.56], [0.97, 0.28]];
/* Glints on the water. Fixed in place, so they stream past and give the sense of moving. */
const GLINTS = Array.from({ length: 46 }, (_, k) => ({ x: (((k * 37) % 100) / 100 - 0.5) * 17, z: (k * 0.83) % 24, w: 0.4 + ((k * 13) % 10) / 9 }));

/** Breaks a line of text to fit a stone. */
function wrap(text: string, max: number) {
  const lines: string[] = [""];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

/** Walk forward over stones made of a person's own experience, through one doorway after another. The further the move, the longer the way. */
export function Way() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const last = useRef({ cam: START, still: false });
  const [now, setNow] = useState(0);
  const [passing, setPassing] = useState(false);
  const [note, setNote] = useState(true);
  const [narrow, setNarrow] = useState(false);
  const { width, height, size } = shape(narrow);

  const draw = (cam: number, still = false) => {
    const box = svg.current;
    if (!box) return;
    last.current = { cam, still };
    const w = box.clientWidth;
    const h = box.clientHeight;
    const slim = w < 700;
    setNarrow(slim);
    const { width: wide, height: tall } = shape(slim);
    const cx = w / 2;
    // The scene is composed below the bar; the sky fills the 80px behind it
    const free = h - 80;
    const horizon = 80 + free * (slim ? 0.52 : 0.5);
    const f = free * (slim ? 0.78 : 0.92);
    box.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const X = (x: number, d: number) => cx + (x * f) / d;
    const Y = (up: number, d: number) => horizon + ((EYE - up) * f) / d;
    const arch = (d: number, half: number, floor: number, spring = 2.9) => {
      const r = n1((half * f) / d);
      return `M${n1(X(-half, d))} ${n1(Y(floor, d))}V${n1(Y(spring, d))}A${r} ${r} 0 0 1 ${n1(X(half, d))} ${n1(Y(spring, d))}V${n1(Y(floor, d))}Z`;
    };
    /** The top of a block, seen from above. */
    const lid = (x: number, half: number, up: number, d: number, depth: number) =>
      `M${n1(X(x - half, d))} ${n1(Y(up, d))}H${n1(X(x + half, d))}L${n1(X(x + half, d + depth))} ${n1(Y(up, d + depth))}H${n1(X(x - half, d + depth))}Z`;
    const block = (el: Element, x: number, half: number, up: number, d: number) => {
      el.setAttribute("x", n1(X(x - half, d)));
      el.setAttribute("y", n1(Y(up, d)));
      el.setAttribute("width", n1((2 * half * f) / d));
      el.setAttribute("height", n1(Math.max(0.1, (up * f) / d)));
    };

    box.querySelectorAll<SVGGElement>("[data-world]").forEach((g, i) => {
      const before = WORLDS[i - 1];
      const world = WORLDS[i];
      const seen = (!before || cam > before.base - 1.2) && (!world || cam < world.end - 0.12);
      g.style.display = seen ? "" : "none";
      if (!seen) return;
      if (before) {
        const d = before.end - cam;
        g.previousElementSibling!.firstElementChild!.setAttribute("d", d < 0.14 ? `M0 0H${w}V${h}H0Z` : arch(d, 1.5, 0.35));
      }
      const get = (name: string) => g.querySelector(`[data-part="${name}"]`)!;
      if (!world) {
        get("sky").setAttribute("width", String(w));
        get("sky").setAttribute("height", String(h));
        return;
      }
      const along = clamp((cam - world.base + 6) / (world.end - world.base + 6));
      const rect = (name: string, y: number, height: number) => {
        const el = get(name);
        el.setAttribute("y", n1(y));
        el.setAttribute("width", String(w));
        el.setAttribute("height", n1(height));
      };
      rect("sky", 0, horizon + 1);
      rect("water", horizon, h - horizon);
      const sun = get("sun");
      sun.setAttribute("cx", n1(w * [0.78, 0.2, 0.3][i]));
      sun.setAttribute("cy", n1(horizon - h * [0.1, 0.15, 0.2][i]));
      sun.setAttribute("r", n1(Math.min(h * 0.075, w * 0.12)));
      g.querySelectorAll("[data-star]").forEach((s, k) => {
        s.setAttribute("cx", n1(w * STARS[k][0]));
        s.setAttribute("cy", n1(horizon * (slim ? 0.42 + STARS[k][1] * 0.5 : STARS[k][1])));
      });
      [0, 1].forEach((k) => {
        const sx = w * 0.56 * (1 + along * (0.12 + k * 0.2));
        const sy = h * (k ? 0.13 : 0.17) * (1 + along * 0.25);
        get(`hill${k}`).setAttribute("transform", `translate(${n1(cx)} ${n1(horizon + 1)}) scale(${n1(sx)} ${n1(-sy)})`);
        get(`echo${k}`).setAttribute("transform", `translate(${n1(cx)} ${n1(horizon)}) scale(${n1(sx)} ${n1(sy * 0.55)})`);
      });
      get("glints").setAttribute(
        "d",
        GLINTS.map((q) => {
          const d = world.base + q.z - cam - 1;
          if (d < 0.9 || d > 20) return "";
          const s = f / d;
          return `M${n1(X(q.x, d))} ${n1(Y(0, d))}h${n1(q.w * s)}v${(0.022 * s).toFixed(2)}h${n1(-q.w * s)}z`;
        }).join(""),
      );

      const d = Math.max(0.12, world.door - cam);
      const back = Math.max(0.12, world.end - cam);
      get("frame").setAttribute("d", arch(d, 2, 0) + arch(d, 1.5, 0.35));
      get("wall").setAttribute("d", arch(d, 1.5, 0.35));
      get("light").setAttribute("d", arch(back, 1.5, 0.35));
      const s = f / d;
      const pool = get("pool");
      pool.setAttribute("d", `M${n1(X(-1.5, d))} ${n1(Y(0, d))}H${n1(X(1.5, d))}L${n1(X(1.9, d) + s * 0.4)} ${n1(Y(0, d) + s * 2)}H${n1(X(-1.9, d) - s * 0.4)}Z`);
      pool.setAttribute("opacity", String(clamp((d - 1) / 2) * 0.4));
      const stepAt = Math.max(0.3, d - 1.3);
      const showStep = d > 1.7;
      const step = get("step");
      const stepTop = get("step-top");
      step.setAttribute("display", showStep ? "" : "none");
      stepTop.setAttribute("display", showStep ? "" : "none");
      block(step, 0, 2.5, 0.3, stepAt);
      stepTop.setAttribute("d", lid(0, 2.5, 0.3, stepAt, 1.4));

      g.querySelectorAll<SVGGElement>("[data-stone]").forEach((el) => {
        const stone = world.stones[Number(el.dataset.stone)];
        const near = stone.z - cam;
        const show = near > 0.9 && near < 19;
        el.style.display = show ? "" : "none";
        if (!show) return;
        const rise = still ? 1 : smooth(clamp(((stone.own ? 11.5 : 9.5) - near) / 3));
        const [ghost, echo, top, face] = el.children;
        const x = slim ? stone.x * 0.45 : stone.x;
        block(ghost, x, wide / 2, tall, near);
        ghost.setAttribute("opacity", String((1 - rise) * clamp((13 - near) / 2)));
        const up = tall * rise;
        block(echo, x, wide / 2, up, near);
        echo.setAttribute("y", n1(Y(0, near)));
        top.setAttribute("d", rise > 0.02 ? lid(x, wide / 2, up, near, 1.1) : "");
        block(face, x, wide / 2, up, near);
        face.setAttribute("viewBox", `0 0 ${wide * 100} ${n1(Math.max(0.1, up * 100))}`);
      });
    });

    const at = WORLDS.findIndex((q) => cam < q.end - 1.1);
    setNow(at < 0 ? WORLDS.length - 1 : at);
    setPassing(at < 0 || WORLDS[at].door - cam < (slim ? 5.8 : 5));
    setNote(cam < 1);
  };

  useGlide(section, (p) => draw(START + (END - START) * clamp(p / RUN)));
  useLayoutEffect(() => {
    // Without motion the buttons switch between three finished pictures
    if (!motionOn()) draw(0.3, true);
    const ro = new ResizeObserver(() => draw(last.current.cam, last.current.still));
    ro.observe(svg.current!);
    return () => ro.disconnect();
  }, []);

  const go = (i: number) => {
    const cam = WORLDS[i].base + 0.3;
    if (!motionOn()) return draw(cam, true);
    const el = section.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * RUN * ((cam - START) / (END - START)), behavior: "smooth" });
  };

  return (
    <section className="way" ref={section} aria-label="Three kinds of move">
      <div className={`way-stage at-${now}${passing ? " passing" : ""}`}>
        <svg ref={svg} aria-hidden="true">
          <defs>
            {LOOK.map((l, i) => (
              <g key={i}>
                <linearGradient id={`way-sky${i}`} x2="0" y2="1"><stop stopColor={l.sky[0]} /><stop offset="1" stopColor={l.sky[1]} /></linearGradient>
                <linearGradient id={`way-water${i}`} x2="0" y2="1"><stop stopColor={l.water[0]} /><stop offset="0.9" stopColor={l.water[1]} /></linearGradient>
              </g>
            ))}
            <linearGradient id="way-echo" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0.45" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <linearGradient id="way-pool" x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          </defs>
          {[...LOOK, null].map((l, i) => (
            <g key={i}>
              <clipPath id={`way-door${i}`}><path d={i ? "" : "M-99 -99H9999V9999H-99Z"} /></clipPath>
              <g data-world={i} clipPath={i ? `url(#way-door${i})` : undefined}>
                {!l && <rect data-part="sky" fill="#f2efe7" />}
                {l && (
                  <>
                    <rect data-part="sky" fill={`url(#way-sky${i})`} />
                    {i === 2 && STARS.map((_, k) => <circle key={k} data-star r={k % 3 ? 1.3 : 2} fill="#fff" opacity={k % 2 ? 0.9 : 0.6} />)}
                    <circle data-part="sun" fill={l.sun} opacity={i === 2 ? 1 : 0.85} />
                    <rect data-part="water" fill={`url(#way-water${i})`} />
                    {HILLS.map((d, k) => (
                      <g key={k}>
                        <path data-part={`echo${k}`} d={d} fill={l.hills[k]} opacity="0.35" />
                        <path data-part={`hill${k}`} d={d} fill={l.hills[k]} />
                      </g>
                    ))}
                    <path data-part="glints" fill="#fff" opacity={i === 2 ? 0.25 : 0.5} />
                    <path data-part="pool" fill="url(#way-pool)" />
                    <path data-part="frame" fill="#fbf9f3" fillRule="evenodd" />
                    <path data-part="wall" fill="#cfc8b6" />
                    <path data-part="light" fill={i < 2 ? LOOK[i + 1].sky[1] : "#f2efe7"} />
                    <path data-part="step-top" fill="#fbf9f3" />
                    <rect data-part="step" fill="#ddd7c8" />
                    {WORLDS[i].stones.map((s, k) => {
                      const lines = wrap(s.text, Math.floor((width - 0.4) / (size * 0.55)));
                      const gap = size * 100 * 1.22;
                      const middle = height * 50 + (s.own ? 0 : 8);
                      return (
                        <g key={s.text} data-stone={k}>
                          <rect fill="none" stroke={i === 2 ? "#c8dfdb" : "#fff"} strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round" />
                          <rect fill="url(#way-echo)" />
                          <path fill={s.own ? "#ffffff" : "#e3f0ed"} />
                          <svg preserveAspectRatio="none">
                            <rect width="400" height="100" fill={s.own ? "#ece7da" : "#b4d2cd"} />
                            {!s.own && <text x={width * 50} y="19" textAnchor="middle" fontSize="13" fontWeight="600" fill="#28547f">Still to add</text>}
                            <text textAnchor="middle" fontSize={size * 100} fontWeight="700" letterSpacing="-0.4" fill="#1f2a35">
                              {lines.map((line, j) => <tspan key={line} x={width * 50} y={middle + (j - (lines.length - 1) / 2) * gap + size * 35}>{line}</tspan>)}
                            </text>
                          </svg>
                        </g>
                      );
                    }).reverse()}
                  </>
                )}
              </g>
            </g>
          ))}
        </svg>
        <div className="way-words">
          <div className="wrap">
            <div className="moves" role="group" aria-label="Kinds of move">
              {DIRECTIONS.map((d, i) => (
                <button key={d.band} type="button" aria-pressed={i === now} onClick={() => go(i)}>{d.band}</button>
              ))}
            </div>
            <ol>
              {DIRECTIONS.map((d, i) => (
                <li key={d.band} className={i === now ? "now" : undefined}>
                  <p>{d.meaning}</p>
                  <div>
                    <h2>{d.role}</h2>
                    <p>First step: {d.next}</p>
                    <p className="unseen">From their CV: {d.has.join("; ")}.{d.needs.length > 0 && ` Still to add: ${d.needs.join("; ")}.`}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="way-note" style={{ opacity: note ? 1 : 0 }}>The stones are lines from an invented person’s CV.</p>
      </div>
    </section>
  );
}
