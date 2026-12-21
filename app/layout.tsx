import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Outfit } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const body = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Signature Lounge — Order food, straight on WhatsApp",
  description:
    "Pizza, Maggi, Indo-Chinese, sandwiches, chai & more. Build your order and send it to Signature Lounge on WhatsApp in seconds.",
  openGraph: {
    title: "Signature Lounge",
    description: "Where business meets leisure. Order online — it lands straight on our WhatsApp.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0705",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // use the full screen on notched phones (safe-area insets are handled in CSS)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
