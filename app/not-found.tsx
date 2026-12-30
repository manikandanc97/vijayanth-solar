import { Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found",
  description:
    "The page you requested could not be found. Return to Vidhyan Cosmic Powers to explore our solar, wind, and hybrid renewable energy solutions.",
};

const QUICK_LINKS = [
  { label: "About Us", href: "/#home-about" },
  { label: "Our Businesses", href: "/#home-businesses" },
  { label: "Projects", href: "/#home-featured-projects" },
  { label: "Blogs", href: "/#blogs-insights" },
] as const;

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <Section
        surface="cream"
        spacing="none"
        aria-labelledby="not-found-heading"
        className="flex flex-1 items-center overflow-x-clip pt-32 pb-16 md:pt-40 md:pb-24 lg:pt-44 lg:pb-28"
      >
        <SolarGridPattern variant="light" />
        <Container className="relative z-10 flex flex-col items-center text-center">
          <div aria-hidden="true" className="not-found-code mb-2 select-none">
            404
          </div>

          <SectionHeading
            as="h1"
            id="not-found-heading"
            eyebrow="Error 404"
            title="Page not"
            accent="found"
            description="The page you are looking for may have been moved, renamed, or is no longer available. Head back home or explore our renewable energy solutions below."
            layout="center"
            surface="light"
          />

          <div className="mt-8 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4 lg:mt-10">
            <Button asChild variant="coral" size="lg">
              <Link href="/">
                Back to Home
                <SignatureArrowIcon className="h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/#contact">
                <Mail className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>Get in Touch</span>
              </Link>
            </Button>
          </div>

          <nav
            aria-label="Helpful links"
            className="mt-12 w-full max-w-xl border-t border-subtle pt-6 lg:mt-14 lg:pt-8"
          >
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-touch items-center text-supporting font-medium text-text-secondary transition-colors duration-200 hover:text-forest focus-visible:rounded-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </Section>
    </main>
  );
}
