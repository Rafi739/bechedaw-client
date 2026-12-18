import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bechedaw | Second-hand finds in Bangladesh",
  description:
    "Discover pre-loved homeware, clothing, accessories, and more on Bechedaw, Bangladesh's second-hand marketplace.",
  applicationName: "Bechedaw",
  openGraph: {
    title: "Bechedaw | Second-hand finds in Bangladesh",
    description:
      "Discover pre-loved finds from people and small businesses across Bangladesh.",
    locale: "en_BD",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
