import Link from "next/link";
import { Curve, Viaduct } from "@/components/divider";

export function Closing({ from = "#fff", title = "Not sure what comes next? Start with a conversation." }: { from?: string; title?: string }) {
  return (
    <>
      <Viaduct from={from} to="var(--blue)" />
      <section className="closing">
        <div className="wrap">
          <h2 data-reveal="left">{title}</h2>
          <Link className="button light" href="/contact" data-reveal="right">Talk to us</Link>
        </div>
      </section>
      <Curve from="var(--blue)" to="var(--blue-deep)" />
    </>
  );
}
