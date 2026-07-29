import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/layout/CartDrawer";
import CustomCursor from "@/components/layout/CustomCursor";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import SplashScreen from "@/components/layout/SplashScreen";
import SmoothScroll from "@/components/layout/SmoothScroll";

export const metadata: Metadata = {
  title: { default: "Concrete Craft", template: "%s | Concrete Craft" },
  description: "Handcrafted gypsum decoration pieces — flower vases, keychains, wall hangings, and candle holders. Made with love in Pakistan.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll>
          <SplashScreen />
          <CustomCursor />
          <Navbar />
          <CartDrawer />
          {children}
          <WhatsAppButton />
        </SmoothScroll>
      </body>
    </html>
  );
}
