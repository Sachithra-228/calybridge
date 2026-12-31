import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Glass } from "@/components/glass";
import { Keepsake } from "@/components/keepsake";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "For companies", description: "Support for the people leaving your company, with their privacy kept." };

export default function Companies() {
  return (
    <>
      <PageHero title="How people leave is part of how you lead." to="var(--mint)">
        Closing a team is hard on everyone in it. Calybridge gives each person something useful to walk away with.
      </PageHero>
      <Keepsake />
      <section className="band seen">
        <div className="wrap">
          <div className="section-head" data-reveal="up">
            <h2>Who can see what</h2>
            <p className="lead">People are more honest when they know who is looking. Compare the two sides.</p>
          </div>
          <Glass />
        </div>
      </section>
      <Closing title="Planning a change in your team?" />
    </>
  );
}
