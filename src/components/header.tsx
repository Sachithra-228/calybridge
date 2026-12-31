"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo, Mark } from "@/components/logo";
import { EMAIL, PAGES } from "@/lib";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // One highlight for the whole menu: it rests on this page's tab and slides to the tab you point at
  const moveTo = (link: HTMLElement | null) => {
    const s = spot.current;
    if (!s) return;
    const appearing = s.style.opacity !== "1";
    s.style.opacity = link ? "1" : "0";
    if (!link) return;
    if (appearing) s.style.transitionProperty = "opacity";
    s.style.width = `${link.offsetWidth}px`;
    s.style.transform = `translateX(${link.getBoundingClientRect().left - nav.current!.getBoundingClientRect().left}px)`;
    if (appearing) {
      void s.offsetWidth;
      s.style.transitionProperty = "";
    }
  };
  const tabOf = (el: Element) => el.closest(".tab-group")?.querySelector<HTMLElement>("a.tab") ?? el.closest<HTMLElement>("a.tab");
  const here = () => nav.current?.querySelector<HTMLElement>("a.tab[data-here]") ?? null;
  const rest = () => moveTo(here());

  useLayoutEffect(() => {
    setOpen(false);
    setDrop(false);
    rest();
    addEventListener("resize", rest);
    document.fonts.ready.then(rest);
    return () => removeEventListener("resize", rest);
  }, [path]);

  // While the side menu is open the page behind it stays still and out of reach
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>("main, body > footer");
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const wide = matchMedia("(min-width: 1021px)");
    const widen = () => setOpen(false);
    root.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    addEventListener("keydown", close);
    wide.addEventListener("change", widen);
    return () => {
      root.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      removeEventListener("keydown", close);
      wide.removeEventListener("change", widen);
    };
  }, [open]);

  return (
    <header className={open ? "site-header open" : "site-header"}>
      <div className="wrap">
        <Link href="/" className="home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <button ref={button} type="button" className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav
          id="nav"
          ref={nav}
          aria-label="Main"
          onPointerOver={(e) => moveTo(tabOf(e.target as Element) ?? here())}
          onPointerLeave={rest}
          onFocus={(e) => moveTo(tabOf(e.target as Element))}
          onBlur={rest}
          onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
        >
          <span ref={spot} className="spot" aria-hidden="true" />
          {PAGES.filter((p) => p.href !== "/contact").map((p) => {
            const about = p.href === "/about";
            const tab = (
              <Link key={p.href} href={p.href} className="tab" data-here={path === p.href || (about && path === "/contact") ? "" : undefined} aria-current={path === p.href ? "page" : undefined}>
                {p.label}
              </Link>
            );
            if (!about) return tab;
            // Talk to us waits under About until you point at it or reach it with the keyboard
            return (
              <div
                key={p.href}
                className={drop ? "tab-group down" : "tab-group"}
                onPointerEnter={(e) => e.pointerType === "mouse" && setDrop(true)}
                onPointerLeave={() => setDrop(false)}
                onFocus={(e) => e.target.matches(":focus-visible") && setDrop(true)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setDrop(false)}
                onKeyDown={(e) => e.key === "Escape" && setDrop(false)}
              >
                {tab}
                <div className="under">
                  <Link href="/contact" aria-current={path === "/contact" ? "page" : undefined} onClick={() => setDrop(false)}>Talk to us</Link>
                </div>
              </div>
            );
          })}
          <Link href="/register" className="button light" aria-current={path === "/register" ? "page" : undefined}>
            Register
          </Link>
          <p className="side-foot">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href="tel:+94112199899">+94 11 219 9899</a>
          </p>
          <Mark className="side-mark" />
        </nav>
      </div>
    </header>
  );
}
