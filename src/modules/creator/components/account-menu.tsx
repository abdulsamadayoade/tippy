"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useMenuState } from "@/hooks/use-menu-state";
import { useMounted } from "@/hooks/use-mounted";
import { useSoundPreference } from "@/hooks/use-sound-preference";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { CreatorAvatar } from "@/components/ui/creator-avatar";
import { Dropdown } from "@/components/ui/dropdown";
import { FluidHover } from "@/components/ui/fluid-hover";
import Link from "next/link";
import { LinkIcon } from "@/components/icons/link";
import { LogoutIcon } from "@/components/icons/logout";
import { MoonIcon } from "@/components/icons/moon";
import { SettingsIcon } from "@/components/icons/settings";
import { SunIcon } from "@/components/icons/sun";
import { VolumeIcon } from "@/components/icons/volume";
import { VolumeOffIcon } from "@/components/icons/volume-off";
import type { CreatorAccountMenuProps } from "../types";

const MENU_ITEM =
  "flex w-full text-menu-item-text cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-ui-sm leading-4.5 font-medium disabled:cursor-default disabled:opacity-60";

export function CreatorAccountMenu({
  displayName,
  username,
  tipUrl,
  avatarUrl,
}: CreatorAccountMenuProps) {
  const router = useRouter();
  const onSettings = usePathname() === "/settings";
  const [signingOut, setSigningOut] = useState(false);
  const { state, toggle, beginClose, containerRef, triggerRef } =
    useMenuState();
  const sound = useSoundPreference();
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const themeReady = mounted && Boolean(resolvedTheme);
  const isDark = themeReady && resolvedTheme === "dark";

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);

    const { error } = await authClient.signOut();
    if (error) {
      setSigningOut(false);
      beginClose();
      return;
    }

    router.push("/login");
    router.refresh();
  }

  const links = [
    { href: `/${username}`, label: "View tip page", Icon: LinkIcon },
    { href: "/settings", label: "Settings", Icon: SettingsIcon },
  ];

  const toggles = [
    {
      label: "Dark mode",
      checked: isDark,
      disabled: !themeReady,
      status: themeReady ? (isDark ? "On" : "Off") : "",
      icon: isDark ? <MoonIcon /> : <SunIcon />,
      onClick: () => setTheme(isDark ? "light" : "dark"),
    },
    {
      label: "Sound effects",
      checked: sound.enabled,
      disabled: false,
      status: sound.enabled ? "On" : "Off",
      icon: sound.enabled ? (
        <VolumeIcon className="size-4.5" />
      ) : (
        <VolumeOffIcon className="size-4.5" />
      ),
      onClick: sound.toggle,
    },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        className="flex h-11 w-12 cursor-pointer items-center justify-center rounded-full transition-opacity duration-150 hover:opacity-90"
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={state === "open"}
        data-cuelume-toggle="tick"
        onClick={toggle}>
        <span
          className={cn(
            "flex rounded-full",
            onSettings && "ring-2 ring-brand-ink ring-offset-2 ring-offset-menu-bg",
          )}>
          <CreatorAvatar
            size="small"
            name={displayName}
            seed={username}
            photoUrl={avatarUrl}
            loading="eager"
          />
        </span>
      </button>

      <Dropdown
        aria-label="Account"
        origin="bottom-right"
        state={state}
        className="absolute -right-1.5 bottom-full shadow-menu z-30 mb-3.5 min-w-56 rounded-2xl bg-menu-bg p-1">
        <FluidHover className="rounded-xl bg-menu-item-hover" />
        <div className="min-w-0 px-2.5 py-2">
          <p className="truncate text-sm font-medium text-main-heading">
            {displayName}
          </p>
          <p className="truncate text-xs text-muted-text">{tipUrl}</p>
        </div>
        <div className="my-1 h-px bg-divider" />
        {links.map(({ href, label, Icon }) => (
          <Link
            className={MENU_ITEM}
            data-fluid-hover=""
            role="menuitem"
            href={href}
            key={href}
            aria-current={href === "/settings" && onSettings ? "page" : undefined}
            data-cuelume-toggle="tick"
            onClick={beginClose}>
            <Icon className="size-4.5" />
            {label}
          </Link>
        ))}
        {toggles.map(({ label, checked, disabled, status, icon, onClick }) => (
          <button
            className={MENU_ITEM}
            data-fluid-hover=""
            role="menuitemcheckbox"
            type="button"
            key={label}
            aria-checked={checked}
            disabled={disabled}
            data-cuelume-toggle=""
            onClick={onClick}>
            {icon}
            {label}
            <span className="ml-auto text-xs font-normal text-muted-text">
              {status}
            </span>
          </button>
        ))}
        <button
          className={MENU_ITEM}
          data-fluid-hover=""
          role="menuitem"
          type="button"
          disabled={signingOut}
          data-cuelume-toggle="tick"
          onClick={signOut}>
          <LogoutIcon className="size-4.5" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </Dropdown>
    </div>
  );
}
