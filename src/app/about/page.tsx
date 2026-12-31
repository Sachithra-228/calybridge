import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "About", description: "Why Calybridge exists, and who is building it." };

export default function About() {
  return (
    <>
      <PageHero title="We are building the part in the middle.">
        People are often told where they stand, or handed a list of vacancies. Few are helped across the space between.
      </PageHero>
      <section className="band">
        <div className="wrap split">
          <h2 data-reveal="left">Why a bridge</h2>
          <div className="prose" data-reveal="right">
            <p>Calybrate is how Sandbox helps people understand how they work. Calybridge adds the bridge: what to do with that understanding when work changes.</p>
            <p>The three arches in our logo rise one after another, and the person stands on the last. That is the idea. You move forward one span at a time, and each one holds.</p>
          </div>
        </div>
      </section>
      <Curve from="#fff" to="var(--mint)" />
      <section className="band mint">
        <div className="wrap split">
          <h2 data-reveal="left">Who is behind it</h2>
          <div className="prose" data-reveal="right">
            <p>Sandbox was established in 2014. It brings together consulting, leadership development and learning by doing, to help people and businesses perform.</p>
            <p><a href="https://sandbox.lk">Visit sandbox.lk</a></p>
          </div>
        </div>
      </section>
      <Closing from="var(--mint)" />
    </>
  );
}
