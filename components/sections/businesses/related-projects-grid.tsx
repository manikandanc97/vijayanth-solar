import { CheckCircle2, MapPin, RefreshCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ProjectRecord } from "@/types/content";

export interface RelatedProjectsGridProps {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  projects: ProjectRecord[];
  surface?: "cream" | "muted";
}

/**
 * Shared related projects band for Solar Plant and Wind Mill pages.
 * Reuses existing project Card and StatusBadge patterns and hides automatically
 * if no published records exist for the category.
 */
export function RelatedProjectsGrid({
  id,
  eyebrow,
  heading,
  headingAccent,
  description,
  projects,
  surface = "cream",
}: RelatedProjectsGridProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <Section
      id={id}
      surface={surface}
      spacing="default"
      aria-labelledby={`${id}-heading`}
    >
      <Container>
        <div className="flex flex-col gap-8 lg:gap-12">
          <SectionHeading
            as="h2"
            id={`${id}-heading`}
            eyebrow={eyebrow}
            title={heading}
            accent={headingAccent}
            description={description}
            layout="split"
            surface="light"
          />

          <StaggerReveal
            selector="article"
            className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:gap-6"
          >
            {projects.map((project, index) => {
              const isCompleted = project.status === "completed";
              const capacityLabel =
                project.capacityType === "installed"
                  ? "Installed Capacity"
                  : "Planned Capacity";

              return (
                <article
                  key={project.id}
                  data-project-slug={project.slug}
                  className="flex h-full"
                >
                  <Card
                    variant="default"
                    className="group flex w-full flex-col overflow-hidden p-0 transition-colors duration-200 hover:border-forest/40"
                  >
                    <div className="p-3 pb-0 lg:p-4 lg:pb-0">
                      <RevealImage
                        direction="left"
                        delay={index * 0.08}
                        className="aspect-project-card w-full rounded-button bg-muted"
                      >
                        <ParallaxHoverImage>
                          <Image
                            src={project.imageSrc}
                            alt={project.imageAlt}
                            fill
                            quality={85}
                            sizes="(min-width: 768px) 48vw, 100vw"
                            className="object-cover object-center"
                          />
                        </ParallaxHoverImage>
                      </RevealImage>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 lg:gap-6 lg:p-6">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2 lg:gap-3">
                          <span className="text-eyebrow text-forest">
                            {project.categoryLabel}
                          </span>
                          <StatusBadge
                            status={isCompleted ? "completed" : "ongoing"}
                            icon={
                              isCompleted ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                              )
                            }
                          >
                            {isCompleted ? "Completed" : "Ongoing"}
                          </StatusBadge>
                        </div>

                        <h3 className="text-card-title font-display text-forest">
                          {project.title}
                        </h3>

                        <p className="text-body text-pretty text-text-secondary">
                          {project.summary}
                        </p>
                      </div>

                      <div className="flex flex-col gap-4">
                        <dl className="flex flex-col border-t border-subtle">
                          <div className="flex items-center justify-between gap-4 border-b border-subtle py-3">
                            <dt className="inline-flex items-center gap-2 text-supporting font-medium text-text-secondary">
                              <MapPin
                                className="h-4 w-4 shrink-0 text-forest"
                                aria-hidden="true"
                              />
                              <span>Location</span>
                            </dt>
                            <dd className="text-supporting font-medium text-forest">
                              {project.location}
                            </dd>
                          </div>

                          <div className="flex items-center justify-between gap-4 border-b border-subtle py-3">
                            <dt className="inline-flex items-center gap-2 text-supporting font-medium text-text-secondary">
                              {project.icon === "wind" ? (
                                <WindTurbineIcon className="h-4 w-4 text-forest" />
                              ) : (
                                <SolarPanelIcon className="h-4 w-4 text-forest" />
                              )}
                              <span>{capacityLabel}</span>
                            </dt>
                            <dd className="text-feature-title font-display text-forest tabular-nums">
                              {project.capacityLabel}
                            </dd>
                          </div>
                        </dl>

                        <Link
                          href="/contact"
                          className="group/link inline-flex min-h-touch w-full items-center justify-between rounded-button text-button text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <span>Enquire About This Category</span>
                          <span
                            aria-hidden="true"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-subtle bg-muted text-forest transition-colors duration-200 group-hover/link:border-forest group-hover/link:bg-forest group-hover/link:text-cream"
                          >
                            <SignatureArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </Card>
                </article>
              );
            })}
          </StaggerReveal>

          {projects.every((p) => p.isPlaceholder) ? (
            <p className="text-supporting text-text-secondary">
              Sample project data displayed for private preview only. Not
              verified company achievements.
            </p>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
