import type { Metadata } from "next";
import "./globals.css";
import { getLocale } from "@/lib/locale-server";
export const metadata: Metadata = {
  title: {
    default: "LEYMAR · La psicóloga de la salsa",
    template: "%s · LEYMAR",
  },
  description: "Cantante y compositora. La psicóloga de la salsa.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={await getLocale()}>
      <body>{children}</body>
    </html>
  );
}
