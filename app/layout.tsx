import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portfolio Foundation | Digdarshan Khadka",
  description: "Typography and theme preview for Digdarshan Khadka’s portfolio.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="backstage">
      <body>{children}</body>
    </html>
  );
}
