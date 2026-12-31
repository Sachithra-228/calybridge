import type { Metadata } from "next";
import { Curve } from "@/components/divider";
import { Letter } from "@/components/letter";
import { Name } from "@/components/name";
import { PageHero } from "@/components/page-hero";
import { Sand } from "@/components/sand";
import { Voice } from "@/components/voice";

export const metadata: Metadata = { title: "About", description: "Why CalyBridge exists, and who is building it, and how to talk to them." };

export default function About() {
  return (
    <>
      <PageHero title="We are building the part in the middle." to="var(--blue-deep)">
        People are often told where they stand, or handed a list of vacancies. Few are helped across the space between.
      </PageHero>
      <Name />
      <Curve from="var(--blue-deep)" to="#ebe5d6" />
      <section className="sand">
        <Sand />
        <div className="wrap">
          <h2>Made at Sandbox</h2>
          <p>Sandbox was established in 2014. It brings together consulting, leadership development and learning by doing, to help people and businesses perform.</p>
          <a className="button" href="https://sandbox.lk">Visit sandbox.lk</a>
        </div>
      </section>
      <Curve from="#ebe5d6" to="var(--blue)" />
      <Letter />
      <Curve from="var(--blue)" to="var(--cream)" />
      <Voice />
      <Curve from="var(--cream)" to="var(--blue-deep)" />
    </>
  );
}
