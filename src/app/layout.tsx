import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./loader.css";
import { Loader } from "@/components/loader";

const title = "Calybridge | Find your next career direction";
const description =
  "Calybridge helps people whose work is changing find their next direction, using evidence from their own experience, with a person beside them.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Calybridge", type: "website" },
};

export const viewport: Viewport = { themeColor: "#3368A0" };

// Runs before paint so the intro only plays on the first page of a session.
const introOnce =
  'try{if(sessionStorage.getItem("cb-intro"))document.documentElement.classList.add("cb-seen");else sessionStorage.setItem("cb-intro","1")}catch(e){}';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introOnce }} />
        <Loader intro />
        {children}
      </body>
    </html>
  );
}
