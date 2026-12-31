import Link from "next/link";
import { Logo } from "@/components/logo";
import { EMAIL, PAGES } from "@/lib";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Link href="/" className="home"><Logo /></Link>
          <p>Calybridge is in development at Sandbox. This site describes what we are building.</p>
        </div>
        <nav aria-label="Footer">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href}>{p.label}</Link>
          ))}
          <Link href="/contact">Contact</Link>
        </nav>
        <p>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <br />
          <a href="https://sandbox.lk">sandbox.lk</a>
        </p>
      </div>
    </footer>
  );
}
