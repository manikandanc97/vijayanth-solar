import Link, { type LinkProps } from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface TextLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
  trailingIcon?: ReactNode;
  surface?: "light" | "dark";
}

export function TextLink({
  children,
  className,
  trailingIcon,
  surface = "light",
  ...props
}: TextLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-2 text-button underline-offset-4 transition-colors duration-200 hover:underline",
        surface === "dark" ? "text-cream" : "text-forest",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {trailingIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </Link>
  );
}
