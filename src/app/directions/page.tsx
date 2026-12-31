import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { PageHero } from "@/components/page-hero";
import { Way } from "@/components/way";

export const metadata: Metadata = { title: "Career directions", description: "Direct, Transfer and Bridge: three kinds of move, each with a reason behind it." };

const PARTS = [
  {
    title: "The reason",
    text: "The lines from your own CV that point this way.",
    slice: (
      <>
        <h3>Human resources officer</h3>
        <b>Why this fits</b>
        <p>“Handled shift rosters and leave for the team”</p>
        <p>“Sat on interview panels for new agents”</p>
      </>
    ),
  },
  {
    title: "What is missing",
    text: "Said plainly, so you can decide if it is worth it.",
    slice: (
      <>
        <b>What is missing</b>
        <p>An HR qualification. Most employers will ask for one, and a part-time certificate is enough to begin.</p>
      </>
    ),
  },
  {
    title: "A first step",
    text: "Small enough to do this week.",
    slice: (
      <>
        <b>A first step</b>
        <p>Compare two part-time HR certificates and ask what employers accept.</p>
      </>
    ),
  },
];

export default function DirectionsPage() {
  return (
    <>
      <PageHero title="Some moves are a step. Some need a bridge." to="var(--mint)">
        Every direction we show says how far it is from where you stand, and why we think you can get there.
      </PageHero>
      <Way />
      <section className="band cream report">
        <div className="wrap">
          <div className="section-head" data-reveal="up">
            <h2>What comes with each direction</h2>
            <p>A report holds three to five directions, and each one is laid out like this. The person in these examples is invented.</p>
          </div>
          <ol>
            {PARTS.map((p) => (
              <li key={p.title}>
                <div className="part" data-reveal="left">
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
                <div className="slice" data-reveal="slice">{p.slice}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Closing from="var(--cream)" />
    </>
  );
}
