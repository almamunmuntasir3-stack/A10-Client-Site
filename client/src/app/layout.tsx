import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Providers from "@/components/Providers";
import SiteShell from "@/components/SiteShell";
import Assistant from "@/components/Assistant";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Notunbazar — Community Buy & Sell Marketplace for Pre-Owned Goods",
  description:
    "Buy smarter and sell easier: give pre-owned products a new home on a trusted community marketplace with verified sellers, moderated listings and secure payments.",
};

// Runs before first paint (injected into <head>): applies the saved/system
// theme to <html> so refreshes and navigations never flash the wrong theme.
const themeInitScript = `(function(){try{var t=localStorage.getItem("bechedaw-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <Script id="bechedaw-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Providers>
          <SiteShell>{children}</SiteShell>
          <Assistant />
        </Providers>
      </body>
    </html>
  );
}
