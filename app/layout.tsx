import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Lilita_One, Nunito } from "next/font/google";
import { stops, toneColors } from "@/lib/stops";
import "./globals.css";

const display = Lilita_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-lilita",
});

const body = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

const title = "Steve McKinnon";
const description =
  "Steve McKinnon films wrestling, takes photographs and builds apps. Based in Glasgow.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mckinnon.bio"),
  title,
  description,
  alternates: { canonical: "/" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: title,
    locale: "en_GB",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: toneColors[stops[0].tone],
  viewportFit: "cover",
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html
    lang="en-GB"
    data-tone={stops[0].tone}
    className={`${display.variable} ${body.variable}`}
    suppressHydrationWarning
  >
    <body>
      {children}
      <Analytics />
      <SpeedInsights />
    </body>
  </html>
);

export default RootLayout;
