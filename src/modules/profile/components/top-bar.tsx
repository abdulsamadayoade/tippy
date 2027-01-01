import Link from "next/link";
import { Logo } from "@/components/elements/logo";
import { ButtonLink } from "@/components/ui/button";

export function TopBar({ signedIn }: { signedIn: boolean }) {
  return (
    <nav
      className="mx-auto flex w-full max-w-180 items-center justify-between gap-3 px-5.5 py-5"
      aria-label="Main">
      <Link href="/">
        <Logo />
      </Link>
      {signedIn && (
        <ButtonLink
          variant="secondary"
          size="xs"
          sound="none"
          href="/overview">
          Dashboard
        </ButtonLink>
      )}
    </nav>
  );
}
