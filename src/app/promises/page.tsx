import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Our promises", description: "Four things Calybridge holds itself to." };

const PROMISES = [
  { title: "No score, no ranking", text: "You will never be reduced to a percentage or compared with a colleague." },
  { title: "You check it first", text: "You read the draft and correct it before it becomes your report." },
  { title: "A person signs it off", text: "Software helps read your CV. A consultant reviews every report before you receive it." },
  { title: "Personality does not pick your career", text: "Your answers help you understand how you work. They never rule a direction in or out." },
];

const COMPARE = [
  { most: "Begin with a vacancy", ours: "Begins with you" },
  { most: "Give you a match score", ours: "Gives you a reason you can check" },
  { most: "Let the employer look first", ours: "Lets you look first" },
  { most: "Leave you with a list", ours: "Leaves you with a person and a plan" },
];

export default function Promises() {
  return (
    <>
      <PageHero title="Four things we hold ourselves to." to="var(--cream)">
        You are trusting us with your working life. This is what we give back.
      </PageHero>
      <section className="promises">
        <ol className="wrap">
          {PROMISES.map((p, i) => (
            <li key={p.title} style={{ "--i": i } as React.CSSProperties}>
              <h2>{p.title}</h2>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <Curve from="var(--cream)" to="#fff" />
      <section className="compare">
        <div className="wrap">
          <h2 data-reveal="up">We looked at how others do this. Then we chose differently.</h2>
          <table>
            <thead>
              <tr><th scope="col">Many job sites and hiring tools</th><th scope="col">Calybridge</th></tr>
            </thead>
            <tbody>
              {COMPARE.map((c, i) => (
                <tr key={c.ours} data-reveal="swap" style={{ "--i": i } as React.CSSProperties}><td>{c.most}</td><td>{c.ours}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Closing title="Questions about how we work? Ask us." />
    </>
  );
}
