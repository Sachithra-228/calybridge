export const EMAIL = "admin@sandbox.lk";
export const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

export const PAGES = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/directions", label: "Directions" },
  { href: "/companies", label: "For companies" },
  { href: "/promises", label: "Our promises" },
  { href: "/about", label: "About" },
];
