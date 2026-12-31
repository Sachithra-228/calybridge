import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Our promises", description: "Four things Calybridge holds itself to." };

const PROMISES = [
  { title: "No score, no ranking", text: "You will never be reduced to a percentage or compared with a colleague." },
  { title: "You check it first", text: "You read the draft and correct it before it becomes your report." },
  { title: "A person signs it off", text: "Software helps read your CV. A consultant reviews every report before you receive it." },
  { title: "Personality does not pick your career", text: "Your answers help you understand how you work. They never rule a direction in or out." },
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
      <Closing from="var(--cream)" title="Questions about how we work? Ask us." />
    </>
  );
}
