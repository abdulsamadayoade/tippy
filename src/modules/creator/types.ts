import type { RefObject } from "react";

type CreatorAccountMenuProps = {
  displayName: string;
  username: string;
  tipUrl: string;
  avatarUrl: string | null;
};

type ShareCreator = Omit<CreatorAccountMenuProps, "tipUrl">;

type ShareSheetProps = ShareCreator & {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
};

type ShareContentProps = ShareCreator & {
  headingId: string;
  onClose: () => void;
};

type ShareQrCodeProps = Omit<CreatorAccountMenuProps, "avatarUrl"> & {
  url: string;
};

export type {
  CreatorAccountMenuProps,
  ShareCreator,
  ShareSheetProps,
  ShareContentProps,
  ShareQrCodeProps,
};
