import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-serif/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { Shell } from "@/components/shell";
import { getLocale, getViewer } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "AutiVibe", template: "%s · AutiVibe" },
  description: "Care-continuity platform connecting rehabilitation centres, specialists and families in Kazakhstan.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f5f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1418" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  return (
    <html lang={locale}>
      <body>
        <Shell viewer={viewer} locale={locale}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
