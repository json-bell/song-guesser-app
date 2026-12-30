import type { Metadata, Viewport } from "next";
import { Geist, Roboto_Mono } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";
import SiteHeader from "@/components/site-header/site-header";
import { THEME, THEME_INIT_SCRIPT } from "@/libs/displaySettings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Its underscores don't touch, so the letters in a blank can be counted.
const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Swiftle",
  description: "Taylor Swift Song Guesser",
};

// Chrome on Android otherwise leaves the page full height behind the keyboard, so scrolling can
// take the pinned guess box off screen. Safari ignores this.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The script changes the theme to the saved one before React hydrates, so the
    // server's <html> can differ.
    <html
      lang="en"
      data-theme={THEME.defaultValue}
      className={`${geistSans.variable} ${robotoMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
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
