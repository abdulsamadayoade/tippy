import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { FluidHover } from "@/components/ui/fluid-hover";
import { faqItems } from "../data";

export function Faq() {
  return (
    <section
      className="mx-auto mt-16 mb-8 w-full max-w-180 px-5"
      aria-labelledby="home-faq-heading">
      <h2
        id="home-faq-heading"
        className="text-center text-2xl font-semibold tracking-display text-main-heading">
        Frequently asked questions
      </h2>
      <div className="relative isolate mx-auto mt-6 max-w-2xl rounded-3xl bg-card-bg p-1 shadow-surface">
        <FluidHover className="rounded-[1.25rem]" />
        {faqItems.map(({ question, answer, link }) => (
          <Accordion key={question} title={question}>
            <p>{answer}</p>
            {link && (
              <Link
                href={link.href}
                className="relative mt-3 inline-block font-medium text-main-heading underline underline-offset-4 hover:text-body-text max-sm:after:absolute max-sm:after:-inset-x-1 max-sm:after:-inset-y-3">
                {link.label}
              </Link>
            )}
          </Accordion>
        ))}
      </div>
      <p className="mt-5 text-center text-sm text-body-text">
        Still need help?{" "}
        <Link
          href="/support"
          className="relative font-medium text-main-heading underline underline-offset-4 hover:text-body-text max-sm:after:absolute max-sm:after:-inset-x-1 max-sm:after:-inset-y-3.5">
          Contact support
        </Link>
        .
      </p>
    </section>
  );
}
