import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";
import SiteHeader from "@/components/site-header/site-header";
import {
  DEFAULT_DISPLAY_SETTINGS,
  DISPLAY_INIT_SCRIPT,
} from "@/libs/displaySettings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Swiftle",
  description: "Taylor Swift Song Guesser",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The script changes the data attributes to the saved ones before React hydrates, so the
    // server's <html> can differ.
    <html
      lang="en"
      data-theme={DEFAULT_DISPLAY_SETTINGS.theme}
      data-outlines={DEFAULT_DISPLAY_SETTINGS.outlines}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: DISPLAY_INIT_SCRIPT }} />
      </head>
      <body>
        <SiteHeader />
        <div className={styles.page}>
          <main className={styles.main}>{children}</main>
        </div>
      </body>
    </html>
  );
}
