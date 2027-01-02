import { Suspense, type ReactNode } from "react";
import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { CreatorAccountMenu } from "@/modules/creator/components/account-menu";
import { CreatorNavigation } from "@/modules/creator/components/navigation";
import { getSessionCreator } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function CreatorLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  if (!getSessionCookie(await headers())) redirect("/login");

  return (
    <main className="min-h-screen bg-bg/90" id="main-content">
      <CreatorNavigation>
        <Suspense fallback={<AccountMenuFallback />}>
          <AccountMenu />
        </Suspense>
      </CreatorNavigation>

      <div className="mx-auto max-w-160 px-5.5 pt-10 pb-32 max-sm:px-4 max-sm:pt-8">
        <Suspense>
          <AccountAlert />
        </Suspense>
        {children}
      </div>
    </main>
  );
}

function AccountMenuFallback() {
  return (
    <div className="flex h-11 w-12 items-center justify-center">
      <Skeleton className="size-8 rounded-full" />
    </div>
  );
}

async function AccountMenu() {
  const { creator } = await getSessionCreator();

  if (!creator) return <AccountMenuFallback />;

  return (
    <CreatorAccountMenu
      displayName={creator.displayName}
      username={creator.username}
      tipUrl={`tippy.cash/${creator.username}`}
      avatarUrl={creator.avatarUrl}
    />
  );
}

async function AccountAlert() {
  const { creator } = await getSessionCreator();

  if (creator?.suspended) {
    return (
      <AlertBanner className="mb-6" variant="danger">
        Your account is suspended — payouts and your public page are paused.
        Contact hello@tippy.cash if you think this is a mistake.
      </AlertBanner>
    );
  }

  if (creator?.payoutsFrozen) {
    return (
      <AlertBanner className="mb-6" variant="danger">
        Withdrawals are temporarily paused while we review recent activity.
        Tips still arrive as usual. Contact hello@tippy.cash with any
        questions.
      </AlertBanner>
    );
  }

  return null;
}
