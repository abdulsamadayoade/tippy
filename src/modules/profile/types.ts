import type { RefObject } from "react";
import type { TipPresets } from "@/types";

type PublicCreator = {
  displayName: string;
  username: string;
  categoryName: string;
  bio: string | null;
  avatarUrl: string | null;
  tipPresets: TipPresets | null;
  allowCustomAmount: boolean;
};

type MonnifyClientConfig = {
  apiKey: string;
  contractCode: string;
};

type ProfileProps = {
  creator: PublicCreator;
  viewerSignedIn: boolean;
  viewerIsOwner: boolean;
  monnify: MonnifyClientConfig | null;
};

type Step = "form" | "success";

type PaymentPhase = "idle" | "opening" | "confirming";

type CheckoutResponse = {
  paymentReference: string;
  amount: number;
  customerFullName: string;
  customerEmail: string;
};

type SuccessProps = {
  creatorName: string;
  confettiRef: RefObject<HTMLCanvasElement | null>;
  checkRef: RefObject<HTMLSpanElement | null>;
  checkState: "out" | "in";
  amount: number;
  message: string;
  receiptEmail?: string;
  viewerSignedIn: boolean;
  reset: () => void;
};

type PresetLabels = [string, string, string, string];

type ResolvedPreset = {
  amount: number;
  label: string;
  suggested: boolean;
};

export type {
  PublicCreator,
  ProfileProps,
  MonnifyClientConfig,
  Step,
  PaymentPhase,
  CheckoutResponse,
  SuccessProps,
  PresetLabels,
  ResolvedPreset,
};
