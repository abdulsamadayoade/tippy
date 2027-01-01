import { ScribbleCircleIllustration } from "@/components/elements/scribble-circle";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { ButtonLink } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Nav />
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
        <h1 className="text-4xl font-semibold leading-[1.3] tracking-tight text-balance text-main-heading">
          There&rsquo;s nothing{" "}
          <span className="relative isolate mx-[0.4em] inline-block whitespace-nowrap">
            here.
            <ScribbleCircleIllustration
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[1.55em] w-[calc(100%+1em)] -translate-1/2 text-[#b87529] dark:text-[#efc478]"
            />
          </span>
        </h1>
        <p className="mt-5 max-w-sm text-base text-pretty text-body-text">
          The link might be mistyped, or the page may have been taken down. If
          someone sent it to you, ask them to check it.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <ButtonLink href="/">Go to Tippy</ButtonLink>
          <ButtonLink variant="secondary" href="/support">
            Get support
          </ButtonLink>
        </div>
      </main>
      <Footer />
    </div>
  );
}
