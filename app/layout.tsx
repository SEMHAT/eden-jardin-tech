import type { Metadata, Viewport } from "next";
import { Fraunces, Inter_Tight } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/components/Cart";
import { getSettings } from "@/lib/data";

const serif = Fraunces({ subsets: ["latin"], variable: "--f-serif", axes: ["opsz", "SOFT"], display: "swap", style: ["normal", "italic"] });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--f-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://eden.eledji.com"),
  title: { default: "L'Eden · Le jardin de la technologie", template: "%s · L'Eden" },
  description: "Smartphones, ordinateurs et accessoires à Lomé : conseil personnalisé, personnalisation, idées cadeaux, livraison 24 h et paiement Mixx by Yas ou Flooz.",
  openGraph: { title: "L'Eden · Le jardin de la technologie", description: "La tech qui pousse au Togo.", images: ["/p/iphone16pro-1.jpg"], locale: "fr_TG", type: "website" },
};
export const viewport: Viewport = { themeColor: "#f5f1ea", width: "device-width", initialScale: 1 };
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <CartProvider giftWrap={s.giftWrap}>
          <SmoothScroll />
          <Header announcement={s.announcement} />
          <main id="main">{children}</main>
          <Footer s={{ whatsapp: s.whatsapp, email: s.email, address: s.address, hours: s.hours, phone: s.phone }} />
        </CartProvider>
      </body>
    </html>
  );
}
