import type { Metadata } from "next";
import { Curve } from "@/components/divider";
import { Letter } from "@/components/letter";
import { Voice } from "@/components/voice";

export const metadata: Metadata = { title: "Talk to us", description: "Write to the people building Calybridge, or call them." };

export default function Contact() {
  return (
    <>
      <Letter />
      <Curve from="var(--blue)" to="var(--cream)" />
      <Voice />
      <Curve from="var(--cream)" to="var(--blue-deep)" />
    </>
  );
}
