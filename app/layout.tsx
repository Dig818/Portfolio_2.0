import { ScrollMotion } from "./scroll-motion";
import "lenis/dist/lenis.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/archivo/latin-700.css";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import "./hero.css";
import "./homepage.css";
import { getRequestTheme } from "./request-theme";

export const metadata: Metadata = {
  title: "Digdarshan Khadka | UI/UX Designer & Web Developer",
  description: "Digdarshan Khadka, a UI/UX designer and web developer in Kathmandu, Nepal.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={await getRequestTheme()}>
      <body><ScrollMotion />{children}</body>
    </html>
  );
}
