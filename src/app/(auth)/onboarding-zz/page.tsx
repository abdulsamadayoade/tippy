import { Suspense } from "react";
import { Onboarding } from "@/modules/onboarding";
export default function Page() {
  return <Suspense><Onboarding categories={[{ id: "5f0c1d0e-8f43-4c62-9a57-0d5d3a1b0001", name: "Music" }]} /></Suspense>;
}
