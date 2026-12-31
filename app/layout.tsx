import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { siteConfig } from "@/config/site";
import { getPublicSiteSettings } from "@/services/content.service";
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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const brandName = settings?.company.name ?? siteConfig.name;
  const defaultTitle =
    settings?.seo.defaultTitle ?? `${brandName} — Renewable Energy Solutions`;
  const description =
    settings?.seo.defaultDescription ?? siteConfig.description;
  const ogImage = settings?.defaultOgImage;

  return {
    title: {
      default: defaultTitle,
      template: `%s | ${brandName}`,
    },
    description,
    metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
    robots: {
      index: siteConfig.allowIndexing,
      follow: siteConfig.allowIndexing,
    },
    ...(ogImage
      ? {
          openGraph: {
            images: [{ url: ogImage.url, alt: ogImage.alt || brandName }],
          },
        }
      : {}),
  };
}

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
        {children}
      </body>
    </html>
  );
}
