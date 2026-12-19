import type { Metadata } from "next";
import {
  Cinzel,
  Oswald,
  EB_Garamond,
  Bodoni_Moda,
  Geist,
  Geist_Mono,
  Cairo,
} from "next/font/google";
import "./globals.css";
import Navbar from "./_components/Navbar/Navbar";
import "@fortawesome/react-fontawesome";
import Footer from "./_components/Footer/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-versace",
});
const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-zara",
});
const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-gucci",
});
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-prada",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cairo = Cairo({
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SHOP.CO - E-commerce Storefront | Mahmoud Nabil",
  description:
    "A Next.js and TypeScript e-commerce storefront with product filters, cart and checkout, built by Mahmoud Nabil.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${oswald.variable} ${garamond.variable} ${bodoni.variable} ${cairo.className} ${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col  mx-auto">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
