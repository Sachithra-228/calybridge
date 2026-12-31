import Link from "next/link";
import { Curve } from "@/components/divider";
import { PageHero } from "@/components/page-hero";

export default function NotFound() {
  return (
    <>
      <PageHero title="This path does not lead anywhere yet.">The page may have moved, or the address may be mistyped.</PageHero>
      <section className="band">
        <div className="wrap">
          <Link className="button" href="/">Go to the home page</Link>
        </div>
      </section>
      <Curve from="#fff" to="var(--blue-deep)" />
    </>
  );
}
