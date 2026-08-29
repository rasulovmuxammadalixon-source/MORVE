import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "../context/LanguageContext";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import { WishlistProvider } from "../context/WishlistContext";
import { ToastProvider } from "../context/ToastContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { BottomNav } from "../components/BottomNav";
import { ToastContainer } from "../components/ui/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "MORVE | Evolve Beyond Limits",
  description: "Свободный стиль для молодых и дерзких. Трендовая одежда прямо из Китая.",
  keywords: "streetwear, одежда, обувь, аксессуары, Ташкент, MORVE",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#030712",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}>
        <LanguageProvider>
          <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <ToastProvider>
                <Header />
                <main className="flex-1 pt-20 pb-20 md:pb-0">
                  {children}
                </main>
                <Footer />
                <BottomNav />
                <ToastContainer />
              </ToastProvider>
            </WishlistProvider>
          </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}