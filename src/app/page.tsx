import Link from "next/link";
import { Choices } from "@/components/choices";
import { Closing } from "@/components/closing";
import { Crossing } from "@/components/crossing";
import { Curve } from "@/components/divider";
import { Journey } from "@/components/journey";
import { Landscape } from "@/components/landscape";
import { World } from "@/components/world";
import { TALK } from "@/lib";

const HEADLINE = "Everything you have done leads somewhere.";
export default function Home() {
  return (
    <>
      <section className="hero">
        <Landscape />
        <div className="wrap">
          <h1 aria-label={HEADLINE}>
            {HEADLINE.split(" ").map((w, i) => (
              <span key={i} aria-hidden="true" className="word" style={{ "--i": i } as React.CSSProperties}><span>{w}</span> </span>
            ))}
          </h1>
          <p>When work ends or stops moving, CalyBridge helps you see what comes next, and walks with you towards it.</p>
          <div className="actions">
            <Link className="button light" href={TALK}>Talk to us</Link>
            <Link className="button line" href="/how-it-works">See how it works</Link>
          </div>
        </div>
      </section>

      <Journey />
      <Curve from="#fff" to="var(--cream)" />
      <Crossing />
      <World />

      <Choices />

      <Closing from="var(--cream)" />
    </>
  );
}
