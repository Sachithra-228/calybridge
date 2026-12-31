import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";
import { Vows } from "@/components/vows";

export const metadata: Metadata = { title: "Our promises", description: "Four things Calybridge holds itself to." };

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
      <Vows />
      <Curve from="var(--blue-deep)" to="#fff" />
      <section className="compare">
        <div className="wrap">
          <h2 data-reveal="up">We looked at how others do this. Then we chose differently.</h2>
        </div>
          <table>
            <thead>
              <tr><th scope="col">Many job sites and hiring tools</th><th scope="col">Calybridge</th></tr>
            </thead>
            <tbody>
              {COMPARE.map((c, i) => (
                <tr key={c.ours} data-reveal="flip" style={{ "--i": i } as React.CSSProperties}><td>{c.most}</td><td><span>{c.ours}</span></td></tr>
              ))}
            </tbody>
          </table>
      </section>
      <Closing title="Questions about how we work? Ask us." />
    </>
  );
}
