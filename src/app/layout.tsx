import type { Metadata, Viewport } from "next";
import { Nunito_Sans } from "next/font/google";
import { resolveContentMode } from "@/lib/content-mode";
import {
  buildRouteRobots,
  getRouteDefinition,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import { DEFAULT_SEO } from "@/lib/seo";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  display: "swap",
});

const ACTIVE_MODE = resolveContentMode();
const HOME_ROUTE = getRouteDefinition("home");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f9f7ef",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: DEFAULT_SEO.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_SEO.description,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    title: DEFAULT_SEO.title,
    description: DEFAULT_SEO.description,
    images: [
      {
        url: `${SITE_ORIGIN}${DEFAULT_SEO.ogImage.url}`,
        width: DEFAULT_SEO.ogImage.width,
        height: DEFAULT_SEO.ogImage.height,
        alt: DEFAULT_SEO.ogImage.alt,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_SEO.title,
    description: DEFAULT_SEO.description,
    images: [
      {
        url: `${SITE_ORIGIN}${DEFAULT_SEO.ogImage.url}`,
        alt: DEFAULT_SEO.ogImage.alt,
        width: DEFAULT_SEO.ogImage.width,
        height: DEFAULT_SEO.ogImage.height,
      },
    ],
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
