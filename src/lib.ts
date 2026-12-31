export const EMAIL = "admin@sandbox.lk";

/** Posts a letter or a registration. `preview` means this is a developer's machine without mail settings, so nothing was sent. */
export async function send(data: Record<string, unknown>): Promise<{ ok: boolean; preview?: boolean }> {
  try {
    const r = await fetch("/api/post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal: AbortSignal.timeout(25000) });
    return await r.json();
  } catch {
    return { ok: false };
  }
}

/** The letter, near the end of About */
export const TALK = "/about#talk";

export const PAGES = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/directions", label: "Directions" },
  { href: "/companies", label: "For companies" },
  { href: "/promises", label: "Our promises" },
  { href: "/about", label: "About" },
];
