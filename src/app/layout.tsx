import type { Metadata, Viewport } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SLACK — Baggy Clothing Co. | Wear It Baggy or Wear It Wrong",
    template: "%s — SLACK Baggy Co.",
  },
  description:
    "SLACK is the baggy clothing co. 22oz fleece hoodies, 22-inch leg-opening denim and wide workwear — cut wide on purpose since 2019. Free shipping over $150.",
  keywords: ["baggy clothes", "oversized clothing", "wide leg denim", "baggy hoodie", "streetwear", "SLACK"],
  openGraph: {
    title: "SLACK — Baggy Clothing Co.",
    description: "Cut wide on purpose. 22oz fleece, 22-inch leg openings, zero taper — ever.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#171310",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${grotesk.variable}`}>
      <body className="bg-bone font-sans text-ink antialiased">
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
