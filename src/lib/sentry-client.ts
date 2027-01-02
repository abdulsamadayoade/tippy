import {
  captureException,
  captureRouterTransitionStart,
  init,
} from "@sentry/nextjs";
import {
  reportError,
  resolveSentryEnvironment,
  sanitizeBreadcrumb,
  scrubEvent,
} from "@/lib/monitoring";

// Always load this with import(), so pages open without waiting for Sentry.
init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: resolveSentryEnvironment(),
  sendDefaultPii: false,
  beforeSend: scrubEvent,
  beforeBreadcrumb: sanitizeBreadcrumb,
});

export { captureException, captureRouterTransitionStart, reportError };
