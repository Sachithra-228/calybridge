"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { DAYS, GROUPS, MATCHES, PEOPLE, SESSIONS, STAGES, TIMES, type Group, type Match, type Person, type Session } from "@/components/desk-data";
import { Logo } from "@/components/logo";

const VIEWS = [
  { id: "today", label: "Today", title: "Where everyone is", icon: "M3 18V13a4 4 0 0 1 8 0v5M11 18v-7a5 5 0 0 1 10 0v7" },
  { id: "cvs", label: "CVs", title: "Collect CVs", icon: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5" },
  { id: "people", label: "People", title: "People", icon: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0" },
  { id: "matches", label: "Matches", title: "Openings that fit", icon: "M3 12h7M14 12h7M10 8v8M14 8v8" },
  { id: "sessions", label: "Sessions", title: "Plan sessions", icon: "M4 6h16v15H4zM4 11h16M8 3v5M16 3v5" },
] as const;
type View = (typeof VIEWS)[number]["id"];
type Data = { people: Person[]; matches: Match[]; sessions: Session[] };
type File_ = { key: string; name: string; reading: boolean };

const watch = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};
const readView = (): View => VIEWS.find((v) => `#${v.id}` === location.hash)?.id ?? "today";
const when = (slot: string) => {
  const [d, t] = slot.split("-").map(Number);
  return `${DAYS[d]}, ${TIMES[t]}`;
};

function Head({ group }: { group: Group }) {
  return (
    <svg className={`dk-head ${group}`} viewBox="0 0 44 62" aria-hidden="true">
      <circle cx="22" cy="14" r="13" />
      <path d="M0 62V54A22 22 0 0 1 44 54V62Z" />
    </svg>
  );
}

/** Admin preview: collect CVs, follow each person across, match them with openings and plan sessions. Everything stays in this tab. */
export function Desk() {
  const view = useSyncExternalStore(watch, readView, () => "today" as View);
  const [group, setGroup] = useState<Group | "all">("all");
  const [data, setData] = useState<Data>({ people: PEOPLE, matches: MATCHES, sessions: SESSIONS });
  const [note, setNote] = useState<{ text: string; back?: Data } | null>(null);
  const [stage, setStage] = useState<number | null>(null);
  const [find, setFind] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [pick, setPick] = useState<number | "group" | null>(null);
  const [files, setFiles] = useState<File_[]>([]);
  const [over, setOver] = useState(false);
  const [invite, setInvite] = useState("");
  const sheet = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const next = useRef(100);
  const first = useRef(true);

  const mine = <T extends { group: Group }>(list: T[]) => list.filter((x) => group === "all" || x.group === group);
  const people = mine(data.people);
  const by = (id: number) => data.people.find((p) => p.id === id)!;
  const matches = data.matches.filter((m) => group === "all" || by(m.person).group === group);
  const sessions = mine(data.sessions);
  const into: Group = group === "all" ? "bank" : group;
  const person = open === null ? null : by(open);
  const waiting = people.filter((p) => p.stage === 4);
  const shown = people.filter((p) => (stage === null || p.stage === stage) && `${p.name} ${p.was} ${p.aim ?? ""}`.toLowerCase().includes(find.trim().toLowerCase()));

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setNote(null);
    scrollTo({ top: 0, behavior: "instant" });
    title.current?.focus({ preventScroll: true });
  }, [view]);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 7000);
    return () => clearTimeout(id);
  }, [note]);
  useEffect(() => {
    if (open !== null) sheet.current?.showModal();
  }, [open]);

  const go = (v: View) => (location.hash = v);
  const change = (to: Partial<Data>, text: string) => {
    setNote({ text, back: data });
    setData({ ...data, ...to });
  };
  const move = (p: Person, to: number, text: string) => change({ people: data.people.map((x) => (x.id === p.id ? { ...x, stage: to } : x)) }, text);

  const act = (p: Person) => {
    if (p.stage === 1) move(p, 2, `Draft sent to ${p.name}.`);
    else if (p.stage === 3) move(p, 4, `Signed off ${p.name}'s report.`);
    else if (p.stage === 4) {
      sheet.current?.close();
      setPick(p.id);
      go("sessions");
    } else if (p.stage === 5) {
      sheet.current?.close();
      go("sessions");
    } else setNote({ text: `Reminder sent to ${p.name}.` });
  };

  const add = (list: FileList | null) => {
    const got = [...(list ?? [])].map((f) => ({ key: `${next.current++}`, name: f.name, reading: true }));
    if (!got.length) return;
    setFiles((f) => [...got, ...f]);
    setTimeout(() => {
      setFiles((f) => f.map((x) => (got.some((g) => g.key === x.key) ? { ...x, reading: false } : x)));
      setData((d) => ({
        ...d,
        people: [...got.map((g) => ({ id: Number(g.key), name: g.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "), group: into, was: "New CV", stage: 1, good: [] })), ...d.people],
      }));
    }, 1700);
  };

  const plan = (slot: string) => {
    if (pick === null) return;
    if (pick === "group") change({ sessions: [...data.sessions, { slot, group: into, title: "Group session" }] }, `Group session planned for ${when(slot)}.`);
    else {
      const p = by(pick);
      change(
        { sessions: [...data.sessions, { slot, person: p.id, group: p.group }], people: data.people.map((x) => (x.id === p.id ? { ...x, stage: 5 } : x)) },
        `${p.name} is planned for ${when(slot)}.`,
      );
    }
    setPick(null);
  };

  // A plain function, not a component, so a row keeps its focus when the data changes
  const row = (p: Person) => (
    <li key={p.id} className="dk-row">
      <button type="button" className="dk-who" onClick={() => setOpen(p.id)}>
        <Head group={p.group} />
        <span><b>{p.name}</b><small>{p.was}</small></span>
      </button>
      <span className="dk-at"><b>{STAGES[p.stage].name}</b><small>{STAGES[p.stage].hint}</small></span>
      <button type="button" className="dk-act" onClick={() => act(p)} aria-label={`${STAGES[p.stage].act}: ${p.name}`}>{STAGES[p.stage].act}</button>
    </li>
  );

  return (
    <div className="dk">
      <div className="dk-rail">
        <header className="site-header"><Link href="/" className="home"><Logo /></Link></header>
        <nav aria-label="Admin">
          {VIEWS.map((v) => (
            <a key={v.id} href={`#${v.id}`} aria-current={view === v.id ? "page" : undefined}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.icon} /></svg>
              {v.label}
            </a>
          ))}
        </nav>
        <p>Preview with invented people. Nothing is saved or sent.</p>
      </div>

      <div className="dk-main">
        <div className="dk-top">
          <h1 ref={title} tabIndex={-1}>{VIEWS.find((v) => v.id === view)!.title}</h1>
          <div className="dk-groups" role="group" aria-label="Show">
            {(["all", "bank", "uni"] as const).map((g) => (
              <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>
                {g !== "all" && <i className={g} />}
                {g === "all" ? "Everyone" : GROUPS[g]}
              </button>
            ))}
          </div>
        </div>

        <div className="dk-view" key={view}>
          {view === "today" && (
            <>
              <ol className="dk-bridge">
                {STAGES.map((s, i) => {
                  const here = people.filter((p) => p.stage === i);
                  return (
                    <li key={s.name}>
                      <button type="button" onClick={() => { setStage(i); setFind(""); go("people"); }}>
                        <span className="dk-crowd">{here.map((p, k) => <span key={p.id} style={{ "--i": k } as CSSProperties}><Head group={p.group} /></span>)}</span>
                        <span className="dk-arch"><b>{here.length}</b></span>
                        <span className="dk-name">{s.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="dk-two">
                <section>
                  <h2>Needs you now</h2>
                  <ul className="dk-list">
                    {[3, 4, 1].flatMap((s) => people.filter((p) => p.stage === s)).slice(0, 5).map(row)}
                  </ul>
                  {![1, 3, 4].some((s) => people.some((p) => p.stage === s)) && <p className="dk-none">Nothing is waiting for you.</p>}
                </section>
                <section>
                  <h2>Coming up</h2>
                  <ul className="dk-soon">
                    {[...sessions].sort((a, b) => a.slot.localeCompare(b.slot)).slice(0, 5).map((s) => (
                      <li key={s.slot} className={s.group}><b>{s.person ? by(s.person).name : s.title}</b><span>{when(s.slot)}</span></li>
                    ))}
                  </ul>
                  {!sessions.length && <p className="dk-none">No sessions yet.</p>}
                </section>
              </div>
            </>
          )}

          {view === "cvs" && (
            <div className="dk-two even">
              <section>
                <label
                  className={over ? "dk-drop over" : "dk-drop"}
                  onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
                >
                  <svg viewBox="0 0 120 130" aria-hidden="true">
                    <path d="M22 6H78L100 28V124H22Z" fill="#fff" />
                    <path d="M78 6V28H100Z" fill="#c8dfdb" />
                    <circle cx="44" cy="36" r="11" fill="#8fb0c9" />
                    <path d="M36 66H86M36 82H86M36 98H68" stroke="#c8dfdb" strokeWidth="7" strokeLinecap="round" />
                  </svg>
                  <b>Drop CVs here</b>
                  <span>or choose files. PDF or Word, as many as you like.</span>
                  <input type="file" multiple accept=".pdf,.doc,.docx" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
                </label>
                <p className="dk-small">They join <b>{GROUPS[into]}</b>. In this preview the files stay on your computer.</p>
              </section>
              <section>
                <h2>Ask someone for their CV</h2>
                <form className="dk-ask" onSubmit={(e) => {
                  e.preventDefault();
                  const name = invite.trim();
                  if (!name) return;
                  change({ people: [{ id: next.current++, name, group: into, was: "Invited just now", stage: 0, good: [] }, ...data.people] }, `${name} is on the list.`);
                  setInvite("");
                }}>
                  <label>Name<input required value={invite} onChange={(e) => setInvite(e.target.value)} maxLength={60} autoComplete="off" /></label>
                  <button className="button" type="submit">Invite</button>
                </form>
                <h2>Just arrived</h2>
                <ul className="dk-list" aria-live="polite">
                  {files.map((f) => (
                    <li key={f.key} className={f.reading ? "dk-file reading" : "dk-file"}><b>{f.name}</b><span>{f.reading ? "Reading" : "Ready"}</span></li>
                  ))}
                  {people.filter((p) => p.stage === 1 && !files.some((f) => Number(f.key) === p.id)).map(row)}
                </ul>
                {!files.length && !people.some((p) => p.stage === 1) && <p className="dk-none">No new CVs.</p>}
              </section>
            </div>
          )}

          {view === "people" && (
            <>
              <div className="dk-find">
                <label><span className="unseen">Find a person</span><input type="search" placeholder="Find a person" value={find} onChange={(e) => setFind(e.target.value)} /></label>
                <div className="dk-steps" role="group" aria-label="Step">
                  <button type="button" aria-pressed={stage === null} onClick={() => setStage(null)}>All steps</button>
                  {STAGES.map((s, i) => <button key={s.name} type="button" aria-pressed={stage === i} onClick={() => setStage(i)}>{s.name}</button>)}
                </div>
              </div>
              <ul className="dk-list wide">{shown.map(row)}</ul>
              {!shown.length && <p className="dk-none">No one here. Try another step or name.</p>}
            </>
          )}

          {view === "matches" && (
            <ul className="dk-matches">
              {matches.map((m) => {
                const p = by(m.person);
                return (
                  <li key={m.id} className={m.state}>
                    <button type="button" className="dk-side" onClick={() => setOpen(p.id)}><Head group={p.group} /><b>{p.name}</b><span>{p.was}</span></button>
                    <ul className="dk-spans">
                      {m.why.map(([need, proof]) => <li key={need}><b>{need}</b><span>{proof}</span></li>)}
                      {m.gap && <li className="gap"><b>{m.gap}</b><span>Still to learn</span></li>}
                    </ul>
                    <div className="dk-side to">
                      <svg viewBox="0 0 60 62" aria-hidden="true"><path d="M4 62V30A26 26 0 0 1 56 30V62Z" fill="#c8dfdb" /><path d="M14 62V32A16 16 0 0 1 46 32V62Z" fill="#28547f" /></svg>
                      <b>{m.role}</b><span>{m.place}. {m.mode}.</span>
                    </div>
                    <div className="dk-ends">
                      {m.state === "new" ? (
                        <>
                          <button type="button" className="button" onClick={() => change({ matches: data.matches.map((x) => (x.id === m.id ? { ...x, state: "asked" } : x)) }, `We asked ${p.name} about ${m.role.toLowerCase()}.`)}>Ask {p.name.split(" ")[0]}</button>
                          <button type="button" className="dk-act" onClick={() => change({ matches: data.matches.map((x) => (x.id === m.id ? { ...x, state: "later" } : x)) }, "Set aside for later.")}>Not now</button>
                        </>
                      ) : (
                        <p>{m.state === "asked" ? `Waiting for ${p.name.split(" ")[0]} to say yes. The employer hears nothing until then.` : "Set aside for later."}</p>
                      )}
                    </div>
                  </li>
                );
              })}
              {!matches.length && <li className="dk-none">No openings fit yet.</li>}
            </ul>
          )}

          {view === "sessions" && (
            <div className="dk-plan">
              <section>
                <h2>Who needs a time?</h2>
                <div className="dk-picks" role="group" aria-label="Who the session is for">
                  {waiting.map((p) => (
                    <button key={p.id} type="button" aria-pressed={pick === p.id} onClick={() => setPick(pick === p.id ? null : p.id)}><Head group={p.group} /><span><b>{p.name}</b><small>One to one</small></span></button>
                  ))}
                  <button type="button" aria-pressed={pick === "group"} onClick={() => setPick(pick === "group" ? null : "group")}>
                    <span className="dk-trio"><Head group={into} /><Head group={into} /><Head group={into} /></span><span><b>A group session</b><small>{GROUPS[into]}</small></span>
                  </button>
                </div>
                <p className="dk-small" role="status">{pick === null ? "Choose who it is for, then a free time." : "Now choose a free time."}</p>
              </section>
              <div className={pick === null ? "dk-week" : "dk-week picking"}>
                {DAYS.map((d, i) => (
                  <section key={d}>
                    <h3>{d}</h3>
                    {TIMES.map((t, k) => {
                      const slot = `${i}-${k}`;
                      const s = data.sessions.find((x) => x.slot === slot);
                      const label = s && (s.person ? by(s.person).name : s.title);
                      if (!s) return <button key={t} type="button" className="dk-free" disabled={pick === null} onClick={() => plan(slot)}><span>{t}</span><b>{pick === null ? "Free" : "Plan here"}</b></button>;
                      const cls = `dk-taken ${s.group}${group !== "all" && s.group !== group ? " dim" : ""}`;
                      return s.person ? (
                        <button key={t} type="button" className={cls} onClick={() => setOpen(s.person!)}><span>{t}</span><b>{label}</b></button>
                      ) : (
                        <div key={t} className={cls}><span>{t}</span><b>{label}</b></div>
                      );
                    })}
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <dialog ref={sheet} className="dk-sheet" aria-labelledby="dk-person" onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        {person && (
          <div>
            <button type="button" className="dk-act" onClick={() => sheet.current?.close()}>Close</button>
            <Head group={person.group} />
            <h2 id="dk-person">{person.name}</h2>
            <p>{person.was}. {GROUPS[person.group]}.</p>
            <ol className="dk-path" aria-label="Steps">
              {STAGES.map((s, i) => <li key={s.name} className={i < person.stage ? "done" : i === person.stage ? "here" : undefined} aria-current={i === person.stage ? "step" : undefined}>{s.name}</li>)}
            </ol>
            {person.good.length > 0 && <><h3>From their CV</h3><ul className="dk-good">{person.good.map((g) => <li key={g}>{g}</li>)}</ul></>}
            {person.way && person.stage > 1 && <><h3>{person.way}</h3><p>{person.aim}</p></>}
            <button type="button" className="button" onClick={() => act(person)}>{STAGES[person.stage].act}</button>
          </div>
        )}
      </dialog>

      <div className="dk-toast" role="status">
        {note && (
          <p>
            {note.text}
            {note.back && <button type="button" onClick={() => { setData(note.back!); setNote(null); }}>Undo</button>}
          </p>
        )}
      </div>
    </div>
  );
}
