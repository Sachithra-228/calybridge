"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/logo";
import { EMAIL, send, TALK } from "@/lib";

/** Register: the pass fills in while you type. Once the registration is sent, the person crosses and the pass is stamped. */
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
    <section className={stage === "done" ? "join in-place" : "join"}>
      <div className="wrap">
        <div className="join-words">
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
                <label>Your name<input required value={name} onChange={(e) => setName(e.target.value)} pattern=".*\S.*" maxLength={80} autoComplete="name" /></label>
                <label>Your email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" /></label>
                {!me && <label>Company<input required value={company} onChange={(e) => setCompany(e.target.value)} pattern=".*\S.*" maxLength={120} autoComplete="organization" /></label>}
                <label className="agree"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Sandbox may write to me about Calybridge.</span></label>
                <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button className="button light" type="submit" disabled={stage === "busy"}>{stage === "busy" ? "Registering" : "Register"}</button>
                <p role="status">{stage === "failed" && `That did not go through. Please try again, or write to ${EMAIL}.`}</p>
              </form>
            </>
          )}
        </div>
        <div className="pass" aria-hidden="true">
          <div className="pass-main">
            <svg viewBox="0 0 500 250">
              <circle cx="392" cy="92" r="44" fill="#fff" />
              <path d="M0 168C90 120 150 150 240 160S400 110 500 142V250H0Z" fill="#8fb0c9" />
              <path d="M0 150H500V250H440V222A40 40 0 0 0 360 222V250H290V222A40 40 0 0 0 210 222V250H140V222A40 40 0 0 0 60 222V250H0Z" fill="#28547f" />
              <g className="walker"><g transform="translate(80 150)" fill="#1f2a35"><circle cy="-50" r="15" /><path d="M-25 0V-6A25 25 0 0 1 25 -6V0Z" /></g></g>
            </svg>
            <div>
              <strong className={name.trim() ? undefined : "empty"}>{name.trim() || "Your name"}</strong>
              <span>{me ? "Crossing to what comes next" : company.trim() || "Your company"}</span>
            </div>
          </div>
          <div className="pass-stub"><span>Calybridge</span><Mark /></div>
          <div className="pass-mark">Registered</div>
        </div>
      </div>
    </section>
  );
}
