type SentryClient = typeof import("@/lib/sentry-client");

// Sentry loads once the page is ready. Errors before that are kept and sent
// as soon as it arrives.
let sentry: SentryClient | undefined;
const earlyErrors: unknown[] = [];

function keepError(event: ErrorEvent | PromiseRejectionEvent) {
  earlyErrors.push("reason" in event ? event.reason : event.error);
}

async function startSentry() {
  sentry = await import("@/lib/sentry-client");

  window.removeEventListener("error", keepError);
  window.removeEventListener("unhandledrejection", keepError);
  for (const error of earlyErrors) sentry.captureException(error);
}

window.addEventListener("error", keepError);
window.addEventListener("unhandledrejection", keepError);

if (document.readyState === "complete") void startSentry();
else window.addEventListener("load", () => void startSentry(), { once: true });

export const onRouterTransitionStart: SentryClient["captureRouterTransitionStart"] =
  (url, navigationType) =>
    sentry?.captureRouterTransitionStart(url, navigationType);
