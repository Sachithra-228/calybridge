import type { Metadata } from "next";
import { Curve } from "@/components/divider";
import { Join } from "@/components/join";

export const metadata: Metadata = { title: "Register", description: "Register, and we will write to you when Calybridge opens." };

export default function Register() {
  return (
    <>
      <Join />
      <Curve from="var(--blue)" to="var(--blue-deep)" />
    </>
  );
}
