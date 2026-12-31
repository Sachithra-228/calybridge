import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";
import { Sight } from "@/components/sight";

export const metadata: Metadata = { title: "For companies", description: "Support for the people leaving your company, with their privacy kept." };

const GIVES = [
  { title: "A clear picture", text: "Each person sees what their years with you have prepared them for." },
  { title: "Time with a person", text: "A consultant sits with them, one to one, to talk it through." },
  { title: "A way to begin", text: "They leave with a 30 day plan, while the change is still fresh." },
];

export default function Companies() {
  return (
    <>
      <PageHero title="How people leave is part of how you lead." to="var(--mint)">
        Closing a team is hard on everyone in it. Calybridge gives each person something useful to walk away with.
      </PageHero>
      <section className="band mint">
        <div className="wrap">
          <h2 data-reveal="up">What each person receives</h2>
          <ul className="rising">
            {GIVES.map((g, i) => (
              <li key={g.title} data-reveal="rise" style={{ "--i": i } as React.CSSProperties}>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Curve from="var(--mint)" to="#fff" />
      <section className="band">
        <div className="wrap split">
          <div data-reveal="left">
            <h2>Who can see what</h2>
            <p className="lead">People are more honest when they know who is looking. Switch sides to compare.</p>
          </div>
          <Sight />
        </div>
      </section>
      <Closing title="Planning a change in your team?" />
    </>
  );
}
