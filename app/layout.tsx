import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { allowIndexing, siteUrl } from "@/lib/config";
import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

const title = "Haelsoft Security | Security engineering and systems integration in Nigeria";
const description = "Hikvision-focused video surveillance, access control and integrated security systems, designed, installed and maintained for homes, businesses and critical facilities in Nigeria.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Haelsoft Security", locale: "en_NG", type: "website", images: [{ url: "/images/social.jpg", width: 1200, height: 630, alt: "Model of a site at night with camera coverage in red" }] },
  robots: { index: allowIndexing, follow: allowIndexing },
};

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG" className={archivo.variable}>
      <body id="top">{children}</body>
    </html>
  );
}
