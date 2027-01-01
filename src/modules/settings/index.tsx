import { resolvePresets } from "@/modules/profile/data";
import { AppInstall } from "@/components/elements/app-install";
import { ProfileCard } from "./components/profile-card";
import { TipPresetsCard } from "./components/tip-presets-card";
import type { SettingsProps } from "./types";

export function Settings({ creator, categories }: SettingsProps) {
  return (
    <section aria-labelledby="settings-heading">
      <h1
        className="text-xl leading-page-heading font-medium tracking-display text-main-heading"
        id="settings-heading">
        Settings
      </h1>

      <ProfileCard creator={creator} categories={categories} />

      <div className="mt-7">
        <h2 className="text-base leading-[1.3] font-medium text-main-heading">
          Tip presets
        </h2>
        <TipPresetsCard
          key={`${creator.categoryName}:${JSON.stringify(creator.tipPresets)}`}
          presets={resolvePresets(creator.tipPresets, creator.categoryName)}
          usingDefaults={creator.tipPresets === null}
          allowCustomAmount={creator.allowCustomAmount}
        />
      </div>
      <AppInstall className="mt-7" />
    </section>
  );
}
