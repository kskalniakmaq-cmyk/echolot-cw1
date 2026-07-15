import type { Metadata, Viewport } from "next";
import { Anton, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Chris' Brand-Font (E-Book, Thumbnails): Anton in Versalien
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://echolot-red.vercel.app"),
  title: "Echolot — Das Community-Ohr für Chris",
  description:
    "Hört in die Kommentare rein: destilliert aus echten YouTube-Kommentaren Content-Ideen, offene Fragen, Mythen im eigenen Publikum und Erfolgsgeschichten.",
  openGraph: {
    title: "Echolot — Das Community-Ohr für Chris",
    description:
      "Hört in die Kommentare rein: Content-Ideen, offene Fragen, Mythen und Erfolgsgeschichten aus 1.350 echten Kommentaren.",
    siteName: "Echolot",
    locale: "de_DE",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#070c0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
