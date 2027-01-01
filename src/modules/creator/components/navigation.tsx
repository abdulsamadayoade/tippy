"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { CreatorAccountMenu } from "./account-menu";
import { HomeTabIcon, PayoutsTabIcon, TipsTabIcon } from "./tab-icons";
import type { CreatorAccountMenuProps } from "../types";

const tabs = [
  { href: "/overview", label: "Home", id: "creator-overview-link", Icon: HomeTabIcon },
  { href: "/tips", label: "Tips", id: "creator-tips-link", Icon: TipsTabIcon },
  { href: "/payouts", label: "Payouts", id: "creator-payouts-link", Icon: PayoutsTabIcon },
] as const;

export function CreatorNavigation(props: CreatorAccountMenuProps) {
  const pathname = usePathname();

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-20 bg-linear-to-t from-bg to-transparent"
        aria-hidden="true"
      />
      <nav
        className="fixed bottom-[max(18px,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-menu-bg p-1.5 shadow-menu"
        aria-label="Creator sections"
        data-floating-navigation="">
        {tabs.map(({ href, label, id, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              className={cn(
                "flex h-11 items-center justify-center overflow-hidden rounded-full text-sm font-medium transition-[width,background-color,color,scale] duration-300 ease-(--ease-smooth) active:scale-[0.96] motion-reduce:transition-none",
                active
                  ? "w-28 bg-primary text-white"
                  : "w-12 text-muted-text hover:text-main-heading",
              )}
              href={href}
              id={id}
              key={href}
              title={active ? undefined : label}
              data-cuelume-toggle=""
              aria-current={active ? "page" : undefined}>
              <Icon className="shrink-0" filled={active} />
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap transition-[max-width,margin,opacity] duration-300 ease-(--ease-smooth) motion-reduce:transition-none",
                  active ? "ml-2 max-w-16" : "max-w-0 opacity-0",
                )}>
                {label}
              </span>
            </Link>
          );
        })}
        <CreatorAccountMenu {...props} />
      </nav>
    </>
  );
}
