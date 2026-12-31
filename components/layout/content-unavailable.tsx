import { FileText } from "lucide-react";
import Link from "next/link";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";

interface ContentUnavailableProps {
  title: string;
  description?: string;
}

/**
 * Explicit branded fallback displayed when mandatory CMS page content is
 * unpublished, archived, or temporarily unavailable from Supabase.
 * Never resurrects static draft or placeholder content.
 */
export function ContentUnavailable({
  title,
  description = "This page is currently being prepared and has not been published yet. Please check back shortly or contact us directly.",
}: ContentUnavailableProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <Section surface="cream" spacing="lg" className="rounded-none">
        <Container className="flex flex-col items-center gap-6 text-center">
          <span
            aria-hidden="true"
            className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-border-default bg-muted text-forest"
          >
            <FileText className="h-6 w-6" />
          </span>
          <div className="flex max-w-xl flex-col gap-3">
            <h1 className="text-heading-2 font-display font-semibold text-forest">
              {title}
            </h1>
            <p className="text-body text-text-secondary">{description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild variant="forest">
              <Link href="/">
                <span>Back to Home</span>
                <SignatureArrowIcon className="h-4.5 w-4.5" />
              </Link>
            </Button>
            <Button asChild variant="coral">
              <Link href="/contact">
                <span>Contact Us</span>
                <SignatureArrowIcon className="h-4.5 w-4.5" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </main>
  );
}
