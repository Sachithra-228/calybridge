"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "@/components/logo";
import { motionOn } from "@/components/motion";
import { EMAIL, send } from "@/lib";

const NOW = {
  me: ["my role is ending", "I want a change", "I am not sure what comes next"],
  team: ["some roles are ending", "we are planning a change", "we are looking at our options"],
};
const WANT = {
  me: ["which work would suit me", "what my experience is good for", "where to begin"],
  team: ["how it works", "what each person receives", "how we would begin"],
};

type Side = keyof typeof NOW;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The plane's way around the message: down to the left, up over the top with one small loop, to rest at the right. */
const route = (w: number, h: number, start: number) =>
  `M${w * 0.5} ${start}C${w * 0.24} ${h * 1.02} ${w * 0.02} ${h * 0.84} ${w * 0.05} ${h * 0.5}S${w * 0.24} ${h * 0.13} ${w * 0.42} ${h * 0.12}` +
  `S${w * 0.6} ${h * 0.01} ${w * 0.52} ${h * 0.01}S${w * 0.46} ${h * 0.13} ${w * 0.6} ${h * 0.14}S${w * 0.8} ${h * 0.13} ${w * 0.88} ${h * 0.09}`;

/** The letter becomes a paper plane, flies around the message and leaves a dotted trail. */
function Plane() {
  const ref = useRef<SVGSVGElement>(null);
  const mask = useId();
  useEffect(() => {
    const svg = ref.current!;
    const [reveal, trail] = [...svg.querySelectorAll<SVGPathElement>("[data-way]")];
    const plane = svg.querySelector<SVGGElement>("[data-plane]")!;
    let done = motionOn() ? 0 : 1;
    let frame = 0;
    let began = 0;
    const draw = () => {
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      const pocket = svg.closest(".envelope")!.querySelector<HTMLElement>(".env-front")!.offsetHeight;
      const d = route(w, h, h - pocket / 2);
      reveal.setAttribute("d", d);
      trail.setAttribute("d", d);
      const long = trail.getTotalLength();
      const fold = Math.min(1, done / 0.16);
      const k = Math.max(0, (done - 0.16) / 0.84);
      const at = long * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
      const a = trail.getPointAtLength(Math.max(0, at - 2));
      const b = trail.getPointAtLength(Math.min(long, at + 2));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const size = (0.4 + 0.6 * fold) * (w < 600 ? 0.62 : 1.15) * (1.35 - 0.35 * k);
      plane.setAttribute("transform", `translate(${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${size.toFixed(3)} ${(Math.cos((angle * Math.PI) / 180) < 0 ? -size : size).toFixed(3)})`);
      plane.style.opacity = String(Math.min(1, fold * 1.6));
      reveal.style.strokeDasharray = `${Math.max(0, at - 46 * size)} ${long + 99}`;
    };
    const step = (now: number) => {
      began ||= now;
      done = Math.min(1, (now - began) / 3400);
      draw();
      if (done < 1) frame = requestAnimationFrame(step);
    };
    draw();
    if (done < 1) frame = requestAnimationFrame(step);
    addEventListener("resize", draw);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", draw);
    };
  }, []);
  return (
    <svg ref={ref} className="flight" aria-hidden="true">
      <mask id={mask} maskUnits="userSpaceOnUse" x="-200" y="-200" width="3000" height="3000"><path data-way fill="none" stroke="#fff" strokeWidth="14" /></mask>
      <path data-way mask={`url(#${mask})`} fill="none" stroke="#a9c5dc" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 15" />
      <g data-plane>
        <path d="M74 0L-60 -42L-34 -5Z" fill="#fff" />
        <path d="M74 0L-34 -5L-28 34L-12 8Z" fill="#8fb0c9" />
        <path d="M74 0L-12 8L-40 44Z" fill="#dfe9e7" />
      </g>
    </svg>
  );
}

/** A letter the visitor completes. It closes in its envelope, is emailed to Sandbox, and leaves as a paper plane. */
export function Letter() {
  const [side, setSide] = useState<Side>("me");
  const [field, setField] = useState("");
  const [size, setSize] = useState("");
  const [now, setNow] = useState(0);
  const [want, setWant] = useState(0);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [stage, setStage] = useState<"open" | "shut" | "sent">("open");
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState(false);
  const trap = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Bring the closed envelope into view, with room above it for the message
  useEffect(() => {
    if (stage === "sent") done.current!.focus({ preventScroll: true });
    if (stage !== "shut") return;
    const id = requestAnimationFrame(() => scrollTo({ top: scrollY + box.current!.getBoundingClientRect().bottom - innerHeight + 24, behavior: motionOn() ? "smooth" : "instant" }));
    return () => cancelAnimationFrame(id);
  }, [stage]);

  const me = side === "me";
  const work = field.trim();
  const people = size.trim();
  const opening = me
    ? work && `My work has been in ${work}.`
    : people && work ? `We are a team of about ${people} in ${work}.` : people ? `We are a team of about ${people}.` : work && `Our work is in ${work}.`;
  const text = [
    "Dear CalyBridge,",
    [`I am writing for ${me ? "myself" : "my company"}.`, opening, `Right now ${NOW[side][now]}.`, `${me ? "I" : "We"} would most like to know ${WANT[side][want]}.`].filter(Boolean).join(" "),
    name.trim(),
  ].filter(Boolean).join("\n\n");

  const post = async () => {
    setFailed(false);
    setStage("shut");
    const [result] = await Promise.all([send({ kind: "letter", email, name, text, website: trap.current?.value }), wait(motionOn() ? 1950 : 0)]);
    setPreview(Boolean(result.preview));
    setFailed(!result.ok);
    setStage(result.ok ? "sent" : "open");
    if (!result.ok) requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  };

  return (
    <section id="talk" className={`post ${stage === "open" ? "" : "shut"} ${stage}`}>
      <div className="wrap post-top">
        <h2>Tell us where you are. We will listen first.</h2>
        <p>You do not need to have it worked out. Fill in what you can.</p>
      </div>
      <div className="envelope" ref={box}>
        <div className="env-back" aria-hidden="true"><i /></div>
        <div className="env-slot">
          <form className="folio" inert={stage !== "open"} onSubmit={(e) => { e.preventDefault(); post(); }}>
            <p>Dear CalyBridge,</p>
            <p>
              I am writing for{" "}
              <span className="hold"><span className="sides" role="group" aria-label="Who the letter is for">
                <button type="button" aria-pressed={me} onClick={() => setSide("me")}>myself</button>
                <button type="button" aria-pressed={!me} onClick={() => setSide("team")}>my company</button>
              </span>.</span>
            </p>
            <p>
              {me ? "My work has been in " : (
                <>We are a team of about <input value={size} onChange={(e) => setSize(e.target.value)} placeholder="how many" inputMode="numeric" maxLength={8} size={Math.max(8, size.length)} autoComplete="off" aria-label="Team size" /> in </>
              )}
              <span className="hold"><input value={field} onChange={(e) => setField(e.target.value)} placeholder="kind of work" maxLength={40} size={Math.max(11, field.length)} autoComplete="off" aria-label="Kind of work" />.</span>
            </p>
            <p>
              Right now{" "}
              <span className="hold">
                <select value={now} onChange={(e) => setNow(Number(e.target.value))} aria-label="What is happening now">
                  {NOW[side].map((o, i) => <option key={o} value={i}>{o}</option>)}
                </select>.
              </span>
            </p>
            <p>
              {me ? "I" : "We"} would most like to know{" "}
              <span className="hold">
                <select value={want} onChange={(e) => setWant(Number(e.target.value))} aria-label="What you would like to know">
                  {WANT[side].map((o, i) => <option key={o} value={i}>{o}</option>)}
                </select>.
              </span>
            </p>
            <p>
              You can write back to me at{" "}
              <span className="hold">
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your email" maxLength={254} size={Math.max(10, email.length)} autoComplete="email" aria-label="Your email" />.
              </span>
            </p>
            <p className="signed">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={50} size={Math.max(10, name.length)} autoComplete="name" aria-label="Your name" />
            </p>
            <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="folio-end">
              <button ref={button} className="button" type="submit">Put it in the envelope</button>
              <span role="status">{failed ? <b>Your letter could not be sent just now. Please try again, or write to {EMAIL}.</b> : "We use your email only to write back to you."}</span>
            </div>
          </form>
        </div>
        <div className="env-front" aria-hidden="true">
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
            <path d="M0 0L500 190L1000 0V300H0Z" fill="#dfe9e7" />
            <path d="M0 300L430 150Q500 126 570 150L1000 300Z" fill="#c8dfdb" />
          </svg>
          <span className="stamp-mark"><Mark /></span>
        </div>
        <div className="env-flap" aria-hidden="true" />
        <div className="env-done">
          {stage === "sent" && <Plane />}
          <h2 ref={done} tabIndex={-1}>Your letter is on its way.</h2>
          <p>We will write back to <b>{email}</b>.</p>
          {preview && <p className="preview">Preview on this computer: mail is not set up yet, so nothing was sent.</p>}
        </div>
      </div>
    </section>
  );
}
