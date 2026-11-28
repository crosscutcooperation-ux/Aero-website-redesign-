import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./stories.css";
import { site } from "./content";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AERO_SITE_URL || "https://aerotechnology.in"),
  title: "Aero Technology | Software, AI & Web Development",
  description: site.heroIntro,
  icons: { icon: "/media/aero-mark.webp" },
  openGraph: {
    title: "Aero Technology",
    description: site.heroIntro,
    images: ["/media/aero-portal-poster-royal.webp"],
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
