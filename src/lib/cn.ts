import { extendTailwindMerge } from "tailwind-merge";

// without this, text-ui-sm is taken for a text colour and dropped when one follows.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["ui-sm"] } },
});

type ClassValue = string | false | null | undefined;

export function cn(...classes: ClassValue[]) {
  return twMerge(classes.filter((className): className is string => Boolean(className)).join(" "));
}
