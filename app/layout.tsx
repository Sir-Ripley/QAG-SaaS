import type { Metadata } from "next";
import Script from 'next/script';
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "QAG SaaS — Quantum Affinity Gravity API",
  description:
    "Metered API access to QAG kinetics fits over the SPARC galaxy sample and the viral resonance index, with provenance and validation status on every response.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="nav">
          <Link href="/" className="brand">
            QAG<span>·SaaS</span>
          </Link>
          <nav>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/docs">API Docs</Link>
            <Link href="/pricing">Pricing</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <p>
            Ripley &amp; Ripley Research · QAG fit statistics are the team&apos;s own fits to
            public data and are labeled as such on every response. Resonance outputs are
            research-use-only.
          </p>
        </footer>
      <Script src="https://quantumaffinitygravity.com/shared/qag-header.js" data-site="QAG SaaS" strategy="afterInteractive" />
      </body>
    </html>
  );
}
