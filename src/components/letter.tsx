"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/logo";
import { motionOn } from "@/components/motion";
import { EMAIL, mail } from "@/lib";

const NOW = {
  me: ["my role is ending", "I want a change", "I am not sure what comes next"],
  team: ["some roles are ending", "we are planning a change", "we are looking at our options"],
};
const WANT = {
  me: ["which work would suit me", "what my experience is good for", "where to begin"],
  team: ["how it works", "what each person receives", "how we would begin"],
};

type Side = keyof typeof NOW;

/** A letter the visitor completes. It folds into its envelope, then opens in their own email. Nothing is sent or kept here. */
export function Letter() {
  const [side, setSide] = useState<Side>("me");
  const [field, setField] = useState("");
  const [size, setSize] = useState("");
  const [now, setNow] = useState(0);
  const [want, setWant] = useState(0);
  const [name, setName] = useState("");
  const [shut, setShut] = useState(false);
  const [copied, setCopied] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Bring the message and the closed envelope into view together
  useEffect(() => {
    if (!shut) return;
    const id = requestAnimationFrame(() => {
      const message = done.current!.parentElement!;
      scrollTo({ top: scrollY + message.getBoundingClientRect().top - 116, behavior: motionOn() ? "smooth" : "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [shut]);

  const me = side === "me";
  const work = field.trim();
  const people = size.trim();
  const opening = me
    ? work && `My work has been in ${work}.`
    : people && work ? `We are a team of about ${people} in ${work}.` : people ? `We are a team of about ${people}.` : work && `Our work is in ${work}.`;
  const text = [
    "Dear Calybridge,",
    [`I am writing for ${me ? "myself" : "my company"}.`, opening, `Right now ${NOW[side][now]}.`, `${me ? "I" : "We"} would most like to know ${WANT[side][want]}.`].filter(Boolean).join(" "),
    name.trim(),
  ].filter(Boolean).join("\r\n\r\n");
  const href = mail(me ? "Calybridge: for me" : "Calybridge: for our company", text);

  const post = () => {
    setShut(true);
    setCopied("");
    timer.current = window.setTimeout(() => {
      done.current?.focus({ preventScroll: true });
      location.href = href;
    }, motionOn() ? 1900 : 0);
  };
  const reopen = () => {
    clearTimeout(timer.current);
    setShut(false);
    requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  };
  const copy = () => navigator.clipboard.writeText(text).then(
    () => setCopied(`Copied. Send it to ${EMAIL}`),
    () => setCopied(`Copying did not work here. Please write to ${EMAIL}`),
  );

  return (
    <section className={shut ? "post shut" : "post"}>
      <div className="wrap post-top">
        <h1>Tell us where you are. We will listen first.</h1>
        <p>You do not need to have it worked out. Fill in what you can.</p>
      </div>
      <div className="envelope">
        <div className="env-back" aria-hidden="true"><i /></div>
        <div className="env-slot">
          <form className="folio" inert={shut} onSubmit={(e) => { e.preventDefault(); post(); }}>
            <p>Dear Calybridge,</p>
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
              <span className="hold"><input ref={first} value={field} onChange={(e) => setField(e.target.value)} placeholder="kind of work" maxLength={40} size={Math.max(11, field.length)} autoComplete="off" aria-label="Kind of work" />.</span>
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
            <p className="signed">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={50} size={Math.max(10, name.length)} autoComplete="name" aria-label="Your name" />
            </p>
            <div className="folio-end">
              <button className="button" type="submit">Put it in the envelope</button>
              <span>It opens in your own email, and you press send. This page keeps nothing.</span>
            </div>
          </form>
        </div>
        <div className="env-done" inert={!shut}>
          <h2 ref={done} tabIndex={-1}>Your letter is ready in your email.</h2>
          <p>Press send there when you are happy with it. If nothing opened, copy it instead.</p>
          <div>
            <button className="button light" type="button" onClick={copy}>Copy the letter</button>
            <a className="button light" href={href}>Open it again</a>
            <button className="button light" type="button" onClick={reopen}>Change something</button>
          </div>
          <p role="status">{copied}</p>
        </div>
        <div className="env-front" aria-hidden="true">
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
            <path d="M0 0L500 190L1000 0V300H0Z" fill="#dfe9e7" />
            <path d="M0 300L430 150Q500 126 570 150L1000 300Z" fill="#c8dfdb" />
          </svg>
          <span className="stamp-mark"><Mark /></span>
        </div>
        <div className="env-flap" aria-hidden="true" />
      </div>
    </section>
  );
}
