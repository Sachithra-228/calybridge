"use client";

import { useEffect, useRef, useState } from "react";
import { motionOn, useScroll } from "@/components/motion";
import { DIRECTIONS } from "@/components/example";

const LINES = ["Led a team of 12 across two shifts", "Trained 40 new starters over three years", "Handled shift rosters and leave for the team"];

/** Scrolling picks a line in the CV and the report page answers it. The lines can also be chosen directly. */
export function Evidence() {
  const section = useRef<HTMLElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [link, setLink] = useState("");
  const item = DIRECTIONS[active];

  useScroll(section, (p) => { if (innerWidth > 960) setActive(Math.min(2, Math.floor(p * 3))); }, "pinned");

  useEffect(() => {
    const draw = () => {
      const d = desk.current!;
      const box = d.getBoundingClientRect();
      const a = d.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
      const b = d.querySelector(".report-reason")!.getBoundingClientRect();
      if (b.left > a.right) {
        const [x0, y0, x1, y1] = [a.right - box.left, a.top + a.height / 2 - box.top, b.left - box.left, b.top + b.height / 2 - box.top];
        const m = (x0 + x1) / 2;
        setLink(`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`);
      } else setLink("");
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(desk.current!);
    return () => ro.disconnect();
  }, [active]);

  const choose = (i: number) => {
    const el = section.current!;
    if (motionOn() && innerWidth > 960) {
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (el.offsetHeight - innerHeight) * ((i + 0.5) / 3), behavior: "smooth" });
    } else setActive(i);
  };

  return (
    <section className="evidence" ref={section}>
      <div className="evidence-stage">
        <div className="wrap">
          <div className="evidence-head">
            <h2>One line in your CV can point somewhere new.</h2>
            <p>Calybridge reads what you have done and shows you where it leads, with the reason next to it.</p>
          </div>
          <div className="desk" ref={desk}>
            <div className="sheet cv">
              <p className="sheet-title">Curriculum vitae (an invented example)</p>
              <p className="sheet-name">Customer service team leader</p>
              <i className="ghost" style={{ width: "62%" }} />
              <i className="ghost" style={{ width: "88%" }} />
              <p className="sheet-sub">Experience</p>
              {LINES.map((l, i) => (
                <button key={l} type="button" aria-pressed={i === active} onClick={() => choose(i)}>{l}</button>
              ))}
              <i className="ghost" style={{ width: "94%" }} />
              <i className="ghost" style={{ width: "71%" }} />
            </div>
            <svg className="desk-link" aria-hidden="true">
              <path key={active} d={link} pathLength={1} />
            </svg>
            <div className="sheet report" aria-live="polite">
              <div className="report-page" key={active}>
                <p className="report-band">{item.band}: {item.meaning.toLowerCase().replace("this person", "you")}</p>
                <h3>{item.role}</h3>
                <dl>
                  <div className="report-reason"><dt>The reason</dt><dd>“{LINES[active]}”</dd></div>
                  <div><dt>What is missing</dt><dd>{item.missing}</dd></div>
                  <div><dt>A first step</dt><dd>{item.next}</dd></div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
