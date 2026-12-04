import type { Metadata, Viewport } from "next";
import { Fraunces, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/components/Cart";

const serif = Fraunces({ subsets: ["latin"], variable: "--f-serif", axes: ["opsz", "SOFT"], display: "swap", style: ["normal", "italic"] });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://eden.eledji.com"),
  title: { default: "L'Eden · Le jardin de la technologie", template: "%s · L'Eden" },
  description: "E-commerce tech interactif au Togo : smartphones, ordinateurs et accessoires, conseil personnalisé, personnalisation, idées cadeaux, livraison à Lomé et paiement mobile money.",
  openGraph: { title: "L'Eden · Le jardin de la technologie", description: "La tech qui pousse au Togo.", images: ["/img/phones-screens.jpg"], locale: "fr_TG", type: "website" },
};
export const viewport: Viewport = { themeColor: "#07110d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
          <SmoothScroll />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
