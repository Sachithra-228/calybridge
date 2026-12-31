"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Word } from "@/components/logo";
import { useScroll } from "@/components/motion";
import { EMAIL, PAGES, TALK } from "@/lib";

/** Every page ends with the footer except Register and Admin, which stand alone. */
export function Footer() {
  return ["/register", "/admin"].includes(usePathname()) ? null : <Foot />;
}

function Foot() {
  const name = useRef<HTMLDivElement>(null);
  // The name fills with light, left to right, as the page reaches its end.
  useScroll(name, () => {
    const el = name.current!;
    const r = el.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
    el.style.setProperty("--fill", `${(100 - k * 100).toFixed(1)}%`);
  });
  return (
    <footer>
      <div className="wrap">
        <nav aria-label="Footer">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href}>{p.label}</Link>
          ))}
          <Link href={TALK}>Talk to us</Link>
          <Link href="/register">Register</Link>
          <Link href="/admin">Admin</Link>
        </nav>
        <address>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <a href="tel:+94112199899">+94 11 219 9899</a>
          <a href="https://sandbox.lk">sandbox.lk</a>
        </address>
        <p>CalyBridge is in development at Sandbox. This site describes what we are building.</p>
      </div>
      <div className="footer-name" ref={name} aria-hidden="true">
        <Word />
        <Word className="lit" />
      </div>
    </footer>
  );
}
