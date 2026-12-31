import type { Metadata } from "next";
import { Join } from "@/components/join";

export const metadata: Metadata = { title: "Register", description: "Register, and we will write to you when CalyBridge opens." };

export default function Register() {
  return <Join />;
}
