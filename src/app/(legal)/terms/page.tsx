import { LegalPage } from "@/modules/legal";
import { terms } from "@/modules/legal/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Service",
  description: "The short, plain-language rules for using Tippy.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="The short, plain-language rules for using Tippy."
      updated="2 January 2027"
      sections={terms}
      crossLinks={[
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Refund & Dispute Policy", href: "/refunds" },
      ]}
    />
  );
}
