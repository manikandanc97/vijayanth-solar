import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const headingWrapperVariants = cva("flex flex-col", {
  variants: {
    layout: {
      left: "max-w-3xl items-start text-left",
      center: "mx-auto max-w-3xl items-center text-center",
      split: "w-full gap-6 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12",
    },
  },
  defaultVariants: {
    layout: "left",
  },
});

export interface SectionHeadingProps {
  as?: "h1" | "h2" | "h3";
  id?: string;
  eyebrow?: string;
  title: string;
  accent?: string;
  description?: string;
  layout?: "left" | "center" | "split";
  surface?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  as = "h2",
  id,
  eyebrow,
  title,
  accent,
  description,
  layout = "left",
  surface = "light",
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;
  const isDark = surface === "dark";

  const headingSizeClass =
    as === "h1"
      ? "text-hero-h1"
      : as === "h3"
        ? "text-heading-3"
        : "text-heading-2";

  const headingColorClass = isDark ? "text-cream" : "text-forest";
  const accentColorClass = isDark ? "text-coral" : "text-heading-accent";
  const descriptionColorClass = isDark
    ? "text-text-inverse-muted"
    : "text-text-secondary";
  const eyebrowColorClass = isDark ? "text-cream" : "text-text-secondary";

  return (
    <div className={cn(headingWrapperVariants({ layout }), className)}>
      <div
        className={cn(
          "flex flex-col",
          layout === "center" && "items-center",
          layout === "split" && "lg:col-span-7",
        )}
      >
        {eyebrow ? (
          <p
            className={cn(
              "mb-3 inline-flex items-center gap-2 text-eyebrow lg:mb-4",
              eyebrowColorClass,
            )}
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
            />
            {eyebrow}
          </p>
        ) : null}
        <HeadingTag
          id={id}
          className={cn(
            headingSizeClass,
            headingColorClass,
            "font-display text-balance",
          )}
        >
          {title}
          {accent ? (
            <>
              {" "}
              <span className={accentColorClass}>{accent}</span>
            </>
          ) : null}
        </HeadingTag>
      </div>
      {description ? (
        <p
          className={cn(
            "text-body text-pretty",
            descriptionColorClass,
            layout === "split" ? "lg:col-span-5" : "mt-4 max-w-2xl lg:mt-5",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
