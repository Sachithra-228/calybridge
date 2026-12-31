"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EMAIL, send, TALK } from "@/lib";

/** Where each person stands on the bridge: the first is you, the others come when you register for a company. */
const TEAM = [[720, "#f2efe7"], [646, "#c8dfdb"], [794, "#a9c5dc"], [572, "#a9c5dc"], [868, "#c8dfdb"]] as const;

/** Register: one form above a bridge. Choosing a company opens its field and brings the others onto the bridge. */
export function Join() {
  const [side, setSide] = useState<"me" | "team">("me");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [consent, setConsent] = useState(false);
  const [stage, setStage] = useState<"open" | "busy" | "failed" | "done">("open");
  const [preview, setPreview] = useState(false);
  const trap = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const me = side === "me";
  useEffect(() => {
    if (stage === "done") title.current?.focus();
  }, [stage]);

  const submit = async () => {
    setStage("busy");
    const result = await send({ kind: "register", side, name, email, company: me ? "" : company, consent, website: trap.current?.value });
    setPreview(Boolean(result.preview));
    setStage(result.ok ? "done" : "failed");
  };

  return (
    <section className={`join ${me ? "" : "team"} ${stage === "done" ? "in-place" : ""}`}>
      <div className="wrap join-words">
          {stage === "done" ? (
            <>
              <h1 ref={title} tabIndex={-1}>{preview ? "This is how it will look." : `You are registered, ${name.trim()}.`}</h1>
              <p>{preview ? "Preview on this computer: mail is not set up yet, so nothing was sent." : <>We will write to <b>{email}</b> when Calybridge opens.</>}</p>
              <p>Want to tell us more now? <Link href={TALK}>Write us a letter</Link>.</p>
            </>
          ) : (
            <>
              <h1>Register for Calybridge</h1>
              <p>We are still building it. Register, and we will write to you when it opens.</p>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
                <div className="sides" role="group" aria-label="Who you are registering for">
                  <button type="button" aria-pressed={me} onClick={() => setSide("me")}>For myself</button>
                  <button type="button" aria-pressed={!me} onClick={() => setSide("team")}>For my company</button>
                </div>
                <div>
                  <div className="pair">
                    <label>Your name<input required value={name} onChange={(e) => setName(e.target.value)} pattern=".*\S.*" maxLength={80} autoComplete="name" /></label>
                    <label>Your email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" /></label>
                  </div>
                  <div className="more" inert={me}>
                    <div><label>Company<input required disabled={me} value={company} onChange={(e) => setCompany(e.target.value)} pattern=".*\S.*" maxLength={120} autoComplete="organization" /></label></div>
                  </div>
                </div>
                <label className="agree"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Sandbox may write to me about Calybridge.</span></label>
                <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button className="button light" type="submit" disabled={stage === "busy"}>{stage === "busy" ? "Registering" : "Register"}</button>
                <p role="status">{stage === "failed" && `That did not go through. Please try again, or write to ${EMAIL}.`}</p>
              </form>
            </>
          )}
        </div>
      <svg className="across" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <clipPath id="above-deck"><path d="M0 -200H1440V101H0Z" /></clipPath>
        <g clipPath="url(#above-deck)"><circle className="dawn" cx="720" cy="100" r="92" fill="#6f9bc3" /></g>
        {TEAM.map(([x, fill], i) => (
          <g key={x} transform={`translate(${x} 101)`}>
            <g className={i ? "mate" : undefined} style={i ? ({ "--from": `${x < 720 ? -420 : 420}px`, "--i": i } as CSSProperties) : undefined} fill={fill}>
              <circle cy="-46" r="13" />
              <path d="M-22 0V-6A22 22 0 0 1 22 -6V0Z" />
            </g>
          </g>
        ))}
        <path d={`M0 100H1440V200H${Array.from({ length: 9 }, (_, i) => `${1412 - i * 160}V172A52 52 0 0 0 ${1308 - i * 160} 172V200`).join("H")}H0Z`} fill="#28547f" />
      </svg>
    </section>
  );
}
