import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { PageHero } from "@/components/page-hero";
import { Trail } from "@/components/trail";

export const metadata: Metadata = { title: "How it works", description: "Five steps from sharing your CV to taking your first step." };

const STEPS = [
  { title: "Share your CV", text: "It does not need to be polished. We are looking for what you have really done: the people you led, the problems you solved, the things you learned." },
  { title: "Answer some questions", text: "They are about how you like to work. There are no right answers, and nothing you say can rule a direction out." },
  { title: "Read your draft", text: "You see it before it is final. If something is wrong or missing, you say so and it is put right." },
  { title: "A consultant checks it", text: "A person reads every report from start to finish. Nothing reaches you on the word of software alone." },
  { title: "Talk it through, then begin", text: "You sit down with an adviser, choose what feels right, and leave with a plan for the next 30 days." },
];

export default function HowItWorks() {
  return (
    <>
      <PageHero title="Five steps from here to there.">
        You do the parts only you can do. We do the reading, the checking and the walking alongside.
      </PageHero>
      <section className="band">
        <div className="wrap">
          <Trail steps={STEPS} />
        </div>
      </section>
      <Closing title="Ready to see what your experience opens?" />
    </>
  );
}
