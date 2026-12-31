import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";
import { Walk } from "@/components/walk";
import { TALK } from "@/lib";

export const metadata: Metadata = { title: "How it works", description: "Five steps from sharing your CV to taking your first step." };

const ASKS = [
  { q: "My CV is old. Is that a problem?", a: "No. Send what you have. You can add what is missing when you read your draft." },
  { q: "Will my employer see my report?", a: "No. A company sees only how many people were invited, started and finished. Your CV, your answers and your report stay with you and the people helping you." },
  { q: "Does software decide what I should do?", a: "No. Software helps read your CV. A consultant reviews every report, and you choose the direction." },
  { q: "What if none of the directions feel right?", a: "Say so. That is what the conversation with an adviser is for." },
];

export default function HowItWorks() {
  return (
    <>
      <PageHero title="Five steps from here to there." to="var(--cream)">
        You do the parts only you can do. We do the reading, the checking and the walking alongside.
      </PageHero>
      <Walk />
      <Curve from="var(--cream)" to="#fff" />
      <section className="band">
        <div className="wrap split">
          <div data-reveal="left">
            <h2>Before you begin</h2>
            <p className="lead">Something else on your mind? <Link href={TALK}>Ask us</Link>.</p>
          </div>
          <div className="asks">
            {ASKS.map((x, i) => (
              <details key={x.q} name="asks" open={i === 0} data-reveal="up" style={{ "--i": i } as React.CSSProperties}>
                <summary>{x.q}</summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Closing title="Ready to see what your experience opens?" />
    </>
  );
}
