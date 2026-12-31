import Link from "next/link";
import { Closing } from "@/components/closing";
import { Crossing } from "@/components/crossing";
import { Curve } from "@/components/divider";
import { FillText } from "@/components/fill-text";
import { PathMap } from "@/components/path-map";

const HEADLINE = "Everything you have done leads somewhere.";
const DOORS = [
  { href: "/how-it-works", title: "For you", text: "What happens, from sharing your CV to your first step.", more: "See how it works" },
  { href: "/companies", title: "For companies", text: "Something useful for each person who is leaving.", more: "See what it offers" },
  { href: "/promises", title: "Our promises", text: "No scores. No ranking. Nothing shared behind your back.", more: "Read all four" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-copy">
            <h1 aria-label={HEADLINE}>
              {HEADLINE.split(" ").map((w, i) => (
                <span key={i} aria-hidden="true" className="word" style={{ "--i": i } as React.CSSProperties}><span>{w}</span> </span>
              ))}
            </h1>
            <p>
              When work ends or stops moving, it is hard to see what comes next. Calybridge looks at your
              experience, shows the directions it opens, and keeps a person beside you as you cross.
            </p>
            <div className="actions">
              <Link className="button light" href="/contact">Talk to us</Link>
              <Link className="text-link" href="/how-it-works">See how it works</Link>
            </div>
          </div>
          <PathMap />
        </div>
      </section>
      <Curve from="var(--blue)" to="#fff" />

      <section className="statement">
        <div className="wrap">
          <FillText>
            Losing a role can feel as if the road has stopped. It has not. What you learned, fixed, led and taught comes with you.
          </FillText>
        </div>
      </section>

      <Curve from="#fff" to="var(--cream)" />
      <Crossing />
      <Curve from="var(--blue-deep)" to="var(--cream)" />

      <section className="doors">
        <div className="wrap">
          <h2 data-reveal="up">Where would you like to start?</h2>
          <ul>
            {DOORS.map((d, i) => (
              <li key={d.href} data-reveal="arch" style={{ "--i": i } as React.CSSProperties}>
                <Link href={d.href}>
                  <strong>{d.title}</strong>
                  <span>{d.text}</span>
                  <em>{d.more}</em>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Closing from="var(--cream)" />
    </>
  );
}
