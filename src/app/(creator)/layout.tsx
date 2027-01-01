import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/elements/logo";
import { AlertBanner } from "@/components/ui/alert-banner";
import { CreatorNavigation } from "@/modules/creator/components/navigation";
import { getSessionCreator } from "@/lib/session";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function CreatorLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { session, creator } = await getSessionCreator();

  if (!session) redirect("/login");
  if (!creator) redirect("/onboarding");

  return (
    <main className="min-h-screen bg-bg/90" id="main-content">
      <header className="mx-auto max-w-160 px-5.5 pt-5 max-sm:px-4">
        <Link className="inline-block" href="/overview">
          <Logo />
        </Link>
      </header>

      <CreatorNavigation
        displayName={creator.displayName}
        username={creator.username}
        tipUrl={`tippy.cash/${creator.username}`}
        avatarUrl={creator.avatarUrl}
      />

      <div className="mx-auto max-w-160 px-5.5 pt-7 pb-32 max-sm:px-4 max-sm:pt-6">
        {creator.suspended && (
          <AlertBanner className="mb-6" variant="danger">
            Your account is suspended — payouts and your public page are paused.
            Contact hello@tippy.cash if you think this is a mistake.
          </AlertBanner>
        )}
        {!creator.suspended && creator.payoutsFrozen && (
          <AlertBanner className="mb-6" variant="danger">
            Withdrawals are temporarily paused while we review recent activity.
            Tips still arrive as usual. Contact hello@tippy.cash with any
            questions.
          </AlertBanner>
        )}
        {children}
      </div>
    </main>
  );
}
