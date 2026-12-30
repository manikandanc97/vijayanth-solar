import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { AnimationProvider } from "@/components/animations/animation-provider";
import { Footer } from "@/components/layout/footer";
import { GlobalLoader } from "@/components/layout/global-loader";
import { Header } from "@/components/layout/header";
import { siteConfig } from "@/config/site";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Renewable Energy Solutions`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
  robots: {
    index: siteConfig.allowIndexing,
    follow: siteConfig.allowIndexing,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-forest antialiased">
        <a
          href="#main-content"
          className="sr-only rounded-button text-button focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-forest focus:px-4 focus:py-3 focus:text-cream"
        >
          Skip to main content
        </a>
        <AnimationProvider hasInitialLoader>
          <GlobalLoader />
          <Header />
          {children}
          <Footer />
        </AnimationProvider>
      </body>
    </html>
  );
}
