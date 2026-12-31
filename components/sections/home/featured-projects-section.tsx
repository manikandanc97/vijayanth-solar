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
import type { FeaturedProjectsContent, ProjectRecord } from "@/types/content";

export interface FeaturedProjectsSectionProps {
  content: FeaturedProjectsContent;
}

function ProjectCapacityIcon({ icon }: { icon: ProjectRecord["icon"] }) {
  if (icon === "wind") {
    return <WindTurbineIcon className="h-4 w-4 text-forest lg:h-5 lg:w-5" />;
  }
  return <SolarPanelIcon className="h-4 w-4 text-forest lg:h-5 lg:w-5" />;
}

/**
 * Section 05 — Featured Projects.
 * Server Component reproducing the approved Google Stitch layout
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 * Uses Coral (#FF7867) CTA styling per implementation requirement.
 */
export function FeaturedProjectsSection({
  content,
}: FeaturedProjectsSectionProps) {
  return (
    <Section
      id="projects"
      surface="cream"
      spacing="default"
      aria-labelledby="projects-heading"
      className="overflow-hidden rounded-none"
    >
      {/* Subtle atmospheric renewable energy background layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <Image
          src={content.backgroundImage.src}
          alt=""
          fill
          quality={60}
          sizes="100vw"
          className="object-cover object-center opacity-10 mix-blend-multiply contrast-90 grayscale"
        />
        <div className="absolute inset-0 bg-linear-to-b from-cream via-cream/10 to-cream" />
      </div>

      <Container className="relative z-10">
        <div className="flex flex-col gap-8 lg:gap-12">
          <div className="border-b border-subtle pb-6 lg:pb-8">
            <SectionHeading
              as="h2"
              id="projects-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="split"
              surface="light"
            />
          </div>

          <StaggerReveal
            selector="article"
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {content.projects.map((project, index) => {
              const isCompleted = project.status === "completed";
              const capacityLabel =
                project.capacityType === "installed"
                  ? "Installed Capacity"
                  : "Planned Capacity";

              return (
                <article
                  key={project.id}
                  data-project-slug={project.slug}
                  data-project-status={project.status}
                  data-capacity-type={project.capacityType}
                  className="flex h-full md:last:col-span-2 md:last:mx-auto md:last:w-1/2 lg:last:col-span-1 lg:last:mx-0 lg:last:w-full"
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
                        <Link
                          href={project.href}
                          className="relative block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <ParallaxHoverImage>
                            <Image
                              src={project.imageSrc}
                              alt={project.imageAlt}
                              fill
                              quality={85}
                              sizes="(min-width: 1280px) 390px, (min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                              className="object-cover object-center"
                            />
                          </ParallaxHoverImage>
                        </Link>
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

                      <div className="flex flex-col gap-5">
                        <dl className="flex flex-col border-t border-subtle">
                          <div className="flex items-center justify-between gap-4 border-b border-subtle py-3">
                            <dt className="inline-flex items-center gap-2 text-supporting font-medium text-text-secondary">
                              <MapPin
                                className="h-4 w-4 shrink-0 text-forest lg:h-5 lg:w-5"
                                aria-hidden="true"
                              />
                              <span>Location</span>
                            </dt>
                            <dd
                              className={
                                project.location === "To be updated"
                                  ? "text-supporting font-medium text-text-secondary"
                                  : "text-supporting font-medium text-forest"
                              }
                            >
                              {project.location}
                            </dd>
                          </div>

                          <div className="flex items-center justify-between gap-4 border-b border-subtle py-3">
                            <dt className="inline-flex items-center gap-2 text-supporting font-medium text-text-secondary">
                              <ProjectCapacityIcon icon={project.icon} />
                              <span>{capacityLabel}</span>
                            </dt>
                            <dd className="text-feature-title font-display text-forest tabular-nums">
                              {project.capacityLabel}
                            </dd>
                          </div>
                        </dl>

                        <Link
                          href={project.href}
                          className="group/link inline-flex min-h-touch w-full items-center justify-between rounded-button text-button text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <span>View Project</span>
                          <span
                            aria-hidden="true"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-subtle bg-muted text-forest transition-colors duration-200 group-hover/link:border-forest group-hover/link:bg-forest group-hover/link:text-cream"
                          >
                            <SignatureArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </Card>
                </article>
              );
            })}
          </StaggerReveal>

          {content.projects.length > 0 &&
          content.projects.every((p) => p.isPlaceholder) ? (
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
