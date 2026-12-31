import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { Gorge } from "@/components/gorge";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Career directions", description: "Direct, Transfer and Bridge: three kinds of move, each with a reason behind it." };

const PARTS = [
  {
    title: "The reason",
    text: "The lines from your own CV that point this way.",
    slice: (
      <>
        <h3>Training coordinator</h3>
        <b>Why this fits</b>
        <p>“Trained 40 new starters over three years”</p>
        <p>“Wrote the team’s call handling guide”</p>
      </>
    ),
  },
  {
    title: "What is missing",
    text: "Said plainly, so you can decide if it is worth it.",
    slice: (
      <>
        <b>What is missing</b>
        <p>Planning a course from start to finish. Most of the training so far was given one to one.</p>
      </>
    ),
  },
  {
    title: "A first step",
    text: "Small enough to do this week.",
    slice: (
      <>
        <b>A first step</b>
        <p>Turn the call handling guide into a short portfolio piece to show at interviews.</p>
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
      <Gorge />
      <Curve from="#12283e" to="var(--cream)" />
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
