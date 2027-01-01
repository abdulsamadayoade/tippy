import { extendTailwindMerge } from "tailwind-merge";

// Our own size and shadow names. Without this they are taken for colours, so
// text-ui-sm gets dropped and shadow-surface hides a field's red error border.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["ui-sm"], shadow: ["surface", "surface-raised", "menu"] } },
});

type ClassValue = string | false | null | undefined;

export function cn(...classes: ClassValue[]) {
  return twMerge(classes.filter((className): className is string => Boolean(className)).join(" "));
}
