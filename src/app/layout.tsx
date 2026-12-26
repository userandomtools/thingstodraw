import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import { resolveContentMode } from "@/lib/content-mode";
import {
  buildRouteRobots,
  getRouteDefinition,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  display: "swap",
});

const ACTIVE_MODE = resolveContentMode();
const HOME_ROUTE = getRouteDefinition("home");
const DEFAULT_TITLE =
  "Things to Draw Today – Easy Ideas & Random Drawing Prompts";
const DEFAULT_DESCRIPTION =
  "Browse illustrated drawing ideas, roll a surprise prompt or pick an easy sketch. See the first shapes and try a playful variation.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: {
    canonical: SITE_ORIGIN,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/images/branding/og-image.png",
        width: 1200,
        height: 630,
        alt: "Things to Draw Today sketchbook cards showing a sleepy tabby cat, smiling strawberry, and ringed planet",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/branding/og-image.png"],
  },
  robots: buildRouteRobots(HOME_ROUTE, ACTIVE_MODE),
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={nunitoSans.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
