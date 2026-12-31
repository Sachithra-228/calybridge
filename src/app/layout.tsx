import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./loader.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Intro } from "@/components/intro";
import { Reveals } from "@/components/motion";

const title = "CalyBridge | Find your next career direction";
const description =
  "CalyBridge helps people whose work is changing find their next direction, using evidence from their own experience, with a person beside them.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | CalyBridge" },
  description,
  openGraph: { title, description, siteName: "CalyBridge", type: "website" },
};

export const viewport: Viewport = { themeColor: "#3368A0" };

// Runs before paint. `js` switches motion on; if the app never starts, it is removed so nothing stays hidden.
const boot = `(function(){var c=document.documentElement.classList;
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){c.add("js");setTimeout(function(){if(!window.cbAlive)c.remove("js")},5000)}
try{if(sessionStorage.getItem("cb-intro"))c.add("cb-seen","cb-ready");else sessionStorage.setItem("cb-intro","1")}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <a className="skip" href="#main">Skip to content</a>
        <Intro />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveals />
      </body>
    </html>
  );
}
