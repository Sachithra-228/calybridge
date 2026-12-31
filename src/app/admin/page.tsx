import type { Metadata } from "next";
import "./admin.css";
import { Desk } from "@/components/desk";

export const metadata: Metadata = { title: "Admin", description: "Where the team follows each person across.", robots: { index: false, follow: false } };

export default function Admin() {
  return <Desk />;
}
