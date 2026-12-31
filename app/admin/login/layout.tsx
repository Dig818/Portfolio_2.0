import type { ReactNode } from "react";
import Link from "next/link";
import "../auth.css";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <main className="owner">
      <Link className="monogram" href="/" aria-label="DK home" />
      <div className="owner-panel">
        <div className="owner-stub">Owner access <span className="pass-barcode" aria-hidden="true" /></div>
        {children}
      </div>
    </main>
  );
}
