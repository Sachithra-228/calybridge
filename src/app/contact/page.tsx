import type { Metadata } from "next";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";
import { EMAIL, mail } from "@/lib";

export const metadata: Metadata = { title: "Contact", description: "Talk to the people building Calybridge." };

export default function Contact() {
  return (
    <>
      <PageHero title="Tell us where you are. We will listen first." to="var(--cream)">
        You do not need to have it worked out. A few lines are enough.
      </PageHero>
      <section className="band cream contact">
        <div className="wrap">
          <a href={mail("Calybridge: for me")} data-reveal="left">
            <h2>I am looking for my next direction</h2>
            <span>Email us about yourself</span>
          </a>
          <a href={mail("Calybridge: for our company")} data-reveal="right">
            <h2>I am asking for my company</h2>
            <span>Email us about your team</span>
          </a>
          <p>
            Or reach Sandbox at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or <a href="tel:+94112199899">+94 11 219 9899</a>.
          </p>
        </div>
      </section>
      <Curve from="var(--cream)" to="var(--blue-deep)" />
    </>
  );
}
