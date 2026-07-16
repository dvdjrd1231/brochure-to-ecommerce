import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Acme Store";

export const metadata: Metadata = {
  title: {
    default: `${storeName} — Shop`,
    template: `%s · ${storeName}`,
  },
  description: `Browse and buy from ${storeName}.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
