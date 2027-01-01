import { siteMetadata } from "./content";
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

export const metadata: Metadata = siteMetadata;

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={await getRequestTheme()}>
      <head>
        {/* Run before the browser restores scroll or follows a saved section hash. */}
        <script dangerouslySetInnerHTML={{ __html: `
          if (location.pathname === "/" && performance.getEntriesByType("navigation")[0]?.type === "reload") {
            history.scrollRestoration = "manual";
            if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
            window.scrollTo(0, 0);
            // PublicMotion returns control to the browser after the initial layout.
          }
        ` }} />
      </head>
      <body><ScrollMotion />{children}</body>
    </html>
  );
}
