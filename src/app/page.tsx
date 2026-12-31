import Link from "next/link";
import { Closing } from "@/components/closing";
import { Crossing } from "@/components/crossing";
import { Curve } from "@/components/divider";
import { Evidence } from "@/components/evidence";
import { Landscape } from "@/components/landscape";

const HEADLINE = "Everything you have done leads somewhere.";
const COMPARE = [
  { most: "Begin with a vacancy", ours: "Begins with you" },
  { most: "Give you a match score", ours: "Gives you a reason you can check" },
  { most: "Let the employer look first", ours: "Lets you look first" },
  { most: "Leave you with a list", ours: "Leaves you with a person and a plan" },
];
const DOORS = [
  { href: "/how-it-works", title: "For you", text: "From sharing your CV to your first step.", sky: ["#3368a0", "#c8dfdb"] },
  { href: "/companies", title: "For companies", text: "Something useful for each person who is leaving.", sky: ["#6f9bbf", "#f2efe7"] },
  { href: "/promises", title: "Our promises", text: "No scores, no ranking, and you read it first.", sky: ["#1f3f60", "#6f9bbf"] },
];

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
          <p>When work ends or stops moving, Calybridge helps you see what comes next, and walks with you towards it.</p>
          <div className="actions">
            <Link className="button light" href="/contact">Talk to us</Link>
            <Link className="button line" href="/how-it-works">See how it works</Link>
          </div>
        </div>
      </section>

      <Evidence />
      <Curve from="#fff" to="var(--cream)" />
      <Crossing />
      <Curve from="var(--blue-deep)" to="#fff" />

      <section className="compare">
        <div className="wrap">
          <h2 data-reveal="up">We looked at how others do this. Then we chose differently.</h2>
          <table>
            <thead>
              <tr><th scope="col">Many job sites and hiring tools</th><th scope="col">Calybridge</th></tr>
            </thead>
            <tbody>
              {COMPARE.map((c, i) => (
                <tr key={c.ours} data-reveal="swap" style={{ "--i": i } as React.CSSProperties}><td>{c.most}</td><td>{c.ours}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Curve from="#fff" to="var(--cream)" />

      <section className="doors">
        <div className="wrap">
          <h2 data-reveal="up">Where would you like to start?</h2>
          <ul>
            {DOORS.map((d, i) => (
              <li key={d.href} data-reveal="up" style={{ "--i": i } as React.CSSProperties}>
                <Link href={d.href}>
                  <span className="window" style={{ background: `linear-gradient(${d.sky[0]}, ${d.sky[1]} 80%)` }}>
                    <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                      <circle cx={300 - i * 90} cy={190 + i * 16} r="34" fill="#f2efe7" />
                      <path d="M-40 290C60 220 130 230 210 270S360 280 440 220V440H-40Z" fill="#a9c5dc" />
                      <path d="M-40 330C80 300 160 350 260 330S400 300 440 310V440H-40Z" fill="#6f9bbf" />
                      <path d="M-40 390C60 350 200 420 440 350V440H-40Z" fill="#28547f" />
                    </svg>
                  </span>
                  <strong>{d.title}</strong>
                  <span>{d.text}</span>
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
