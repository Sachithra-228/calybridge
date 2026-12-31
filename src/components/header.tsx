"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo, Mark } from "@/components/logo";
import { EMAIL, PAGES } from "@/lib";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // One line for the whole menu: it rests under this page's tab and slides to the tab you point at
  const moveTo = (link: HTMLElement | null) => {
    const s = spot.current;
    if (!s) return;
    const appearing = s.style.opacity !== "1";
    s.style.opacity = link ? "1" : "0";
    if (!link) return;
    if (appearing) s.style.transitionProperty = "opacity";
    const pad = parseFloat(getComputedStyle(link).paddingLeft);
    s.style.width = `${link.offsetWidth - pad * 2}px`;
    s.style.transform = `translateX(${link.offsetLeft + pad}px)`;
    if (appearing) {
      void s.offsetWidth;
      s.style.transitionProperty = "";
    }
  };
  const rest = () => moveTo(nav.current?.querySelector<HTMLElement>("a.tab[aria-current]") ?? null);

  useLayoutEffect(() => {
    setOpen(false);
    rest();
    addEventListener("resize", rest);
    document.fonts.ready.then(rest);
    return () => removeEventListener("resize", rest);
  }, [path]);

  // The bar leaves while you read down the page and returns as soon as you scroll back up
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let turn = scrollY; // where the current direction began
    let down = false;
    const show = () => el.classList.remove("away");
    const move = () => {
      const y = Math.min(Math.max(0, scrollY), document.documentElement.scrollHeight - innerHeight);
      if (down ? y > turn : y < turn) turn = y;
      else if (Math.abs(y - turn) > 8) {
        down = !down;
        turn = y;
      }
      el.classList.toggle("away", down && y > 80 && !el.classList.contains("open"));
    };
    addEventListener("scroll", move, { passive: true });
    el.addEventListener("focusin", show);
    return () => {
      show();
      removeEventListener("scroll", move);
      el.removeEventListener("focusin", show);
    };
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

  if (path === "/admin") return null; // it has its own menu
  // Register stands alone: only the logo stays, as the way back
  if (path === "/register")
    return (
      <header className="site-header alone">
        <div className="wrap">
          <Link href="/" className="home"><Logo /></Link>
        </div>
      </header>
    );

  return (
    <header ref={bar} className={open ? "site-header open" : "site-header"}>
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
          onPointerOver={(e) => moveTo((e.target as Element).closest<HTMLElement>("a.tab") ?? nav.current!.querySelector<HTMLElement>("a.tab[aria-current]"))}
          onPointerLeave={rest}
          onFocus={(e) => moveTo((e.target as Element).closest<HTMLElement>("a.tab"))}
          onBlur={rest}
          onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
        >
          <span ref={spot} className="spot" aria-hidden="true" />
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} className="tab" aria-current={path === p.href ? "page" : undefined}>
              {p.label}
            </Link>
          ))}
          <Link href="/register" className="button light">Register</Link>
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
