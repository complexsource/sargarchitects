import { Consent } from "../components/Consent";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "./style.css";
import Link from "next/link";
import { Header, Arrow } from "../components/Ui";
import Analytics from "../components/Analytics";
import { base, data } from "../lib";
export const metadata = {
  metadataBase: new URL(base),
  verification: {
    google: process.env.GOOGLE_VERIFICATION,
    other: process.env.BING_VERIFICATION
      ? { "msvalidate.01": process.env.BING_VERIFICATION }
      : undefined,
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer>
          <Link href="/ahmedabad" className="studioAddress">
            <small>Sarg Architect – Ahmedabad Studio</small>
            <span>{data.address}</span>
          </Link>
          <a className="line" href={"tel:" + data.phone}>
            Call {data.displayPhone}
          </a>
          <Link className="big" href="/contact">
            Request a consultation <Arrow />
          </Link>
          <div className="between">
            <a href={"mailto:" + data.email}>{data.email}</a>
            <Link href="/process">Our process</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/planning">Planning tools</Link>
            <Link href="/faq">FAQs</Link>
            <Link href="/ahmedabad">Ahmedabad studio</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/cookies">Cookies</Link>
            <Link href="/terms">Terms</Link>
            <Analytics />
          </div>
        </footer>
        <Consent />
      </body>
    </html>
  );
}
