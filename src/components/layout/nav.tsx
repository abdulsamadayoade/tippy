"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button, ButtonLink } from "../ui/button";
import { SoundToggle } from "../ui/sound-toggle";
import { ThemeToggle } from "../ui/theme-toggle";
import { Logo } from "../elements/logo";

export function Nav() {
  return (
    <nav
      className="mx-auto flex w-full max-w-180 items-center justify-between gap-3 px-5.5 py-5 max-sm:[&_:is(a,button)]:relative max-sm:[&_:is(a,button)]:after:absolute max-sm:[&_:is(a,button)]:after:-inset-x-1 max-sm:[&_:is(a,button)]:after:-inset-y-2.5 max-[23rem]:[&_:is(a,button)]:after:-inset-y-1"
      aria-label="Main">
      <Link href="/">
        <Logo />
      </Link>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
        <NavLinks />
        <div className="flex shrink-0 items-center gap-2">
          <SoundToggle />
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}

function NavLinks() {
  const pathname = usePathname();

  if (pathname.startsWith("/onboarding")) return <SignOutButton />;

  return (
    <>
      {pathname !== "/login" && (
        <ButtonLink variant="secondary" size="xs" href="/login">
          Sign in
        </ButtonLink>
      )}
      {pathname !== "/register" && (
        <ButtonLink variant="secondary" size="xs" href="/register">
          Claim my link
        </ButtonLink>
      )}
    </>
  );
}

function SignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);

    const { error } = await import("@/lib/auth-client")
      .then(({ authClient }) => authClient.signOut())
      .catch(() => ({ error: true }));
    if (error) {
      setSigningOut(false);
      setSignOutFailed(true);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  return (
    <Button
      variant="secondary"
      size="xs"
      loading={signingOut}
      loadingText="Signing out…"
      onClick={signOut}>
      {signOutFailed ? "Couldn’t sign out. Try again" : "Sign out"}
    </Button>
  );
}
