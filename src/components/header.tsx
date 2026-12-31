"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { PAGES } from "@/lib";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={open ? "site-header open" : "site-header"}>
      <div className="wrap">
        <Link href="/" className="home">
          <Logo />
        </Link>
        <button type="button" className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="nav" aria-label="Main">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined}>
              {p.label}
            </Link>
          ))}
          <Link href="/contact" className="button light" aria-current={path === "/contact" ? "page" : undefined}>
            Talk to us
          </Link>
        </nav>
      </div>
    </header>
  );
}
