import { brand } from "@/data/brand";
import { LAUNCH_SCREENS } from "@/data/launch-screens";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "next-themes";
import { Geist } from "next/font/google";
import { Sounds } from "@/components/layout/sounds";
import { AppInstallProvider } from "@/components/elements/app-install/provider";
import { SITE_URL, isProductionSite } from "@/lib/site";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
});

const DESCRIPTION =
  "One simple link to collect tips in naira — notes from your fans, automatic payouts to your bank every Friday.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tippy — Get tipped in naira with one link",
    template: "%s · Tippy",
  },
  description: DESCRIPTION,
  applicationName: "Tippy",
  appleWebApp: {
    capable: true,
    title: "Tippy",
    statusBarStyle: "default",
    startupImage: LAUNCH_SCREENS,
  },
  // iPhones ignore launch screens without this older tag.
  other: { "apple-mobile-web-app-capable": "yes" },
  openGraph: {
    siteName: "Tippy",
    type: "website",
    locale: "en_NG",
    title: "Tippy — Get tipped in naira with one link",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Vercel only auto-noindexes *.vercel.app — staging.tippy.cash needs this.
  ...(isProductionSite() ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brand.primary,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={geist.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AppInstallProvider>
            {children}
            <Sounds />
            <Analytics />
          </AppInstallProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
