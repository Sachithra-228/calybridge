import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { Directions } from "@/components/directions";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Career directions", description: "Direct, Transfer and Bridge: three kinds of move, each with a reason behind it." };

const PARTS = [
  { title: "The reason", text: "The lines from your own CV that point this way." },
  { title: "What is missing", text: "Said plainly, so you can decide if it is worth it." },
  { title: "A first step", text: "Small enough to do this week." },
];

export default function DirectionsPage() {
  return (
    <>
      <PageHero title="Some moves are a step. Some need a bridge." to="var(--cream)">
        Every direction we show says how far it is from where you stand, and why we think you can get there.
      </PageHero>
      <section className="band cream">
        <div className="wrap">
          <div className="section-head" data-reveal="up">
            <h2>Three kinds of move</h2>
            <p>
              Choose one to see how it could look for a customer service team leader with eleven years in one
              company. This person is invented for the example.
            </p>
          </div>
          <Directions />
        </div>
      </section>
      <Curve from="var(--cream)" to="#fff" />
      <section className="band">
        <div className="wrap split">
          <h2 data-reveal="left">What comes with each direction</h2>
          <dl className="lines">
            {PARTS.map((p, i) => (
              <div key={p.title} data-reveal="right" style={{ "--i": i } as React.CSSProperties}>
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Closing />
    </>
  );
}
