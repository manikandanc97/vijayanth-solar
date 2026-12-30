import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-button text-button whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        /* Default — Coral (#FF7867) bg with Forest Green (#174D35) text/icons; Sunex ripple fills Forest Green with Cream text */
        coral:
          "btn-sunex btn-sunex-coral bg-coral text-coral-foreground hover:text-cream focus-visible:text-cream",
        /* Optional WCAG AA accessible coral CTA alternative (5.20:1 contrast) */
        "coral-accessible":
          "btn-sunex btn-sunex-coral-accessible bg-coral-accessible text-cream hover:text-cream",
        outline:
          "btn-sunex btn-sunex-outline border border-forest bg-transparent text-forest hover:text-cream focus-visible:text-cream",
        "outline-light":
          "btn-sunex btn-sunex-outline-light border border-cream bg-transparent text-cream hover:text-dark focus-visible:text-dark",
        forest:
          "btn-sunex btn-sunex-forest bg-forest text-cream hover:text-cream",
        light:
          "btn-sunex btn-sunex-light bg-cream text-forest hover:text-cream focus-visible:text-cream",
        link: "h-auto rounded-none px-0 text-forest underline-offset-4 hover:underline",
      },
      size: {
        default: "h-button px-6",
        sm: "min-h-touch px-4",
        lg: "h-button px-8",
        icon: "h-button w-button p-0",
      },
    },
    defaultVariants: {
      variant: "coral",
      size: "default",
    },
  },
);

export type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariants>["variant"]
>;
export type ButtonSize = NonNullable<
  VariantProps<typeof buttonVariants>["size"]
>;

interface ButtonBaseProps
  extends
    Omit<ComponentPropsWithoutRef<"button">, "color">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

type ButtonRequiredIconProps =
  | {
      leadingIcon: ReactNode;
      trailingIcon?: ReactNode;
    }
  | {
      leadingIcon?: ReactNode;
      trailingIcon: ReactNode;
    };

type StandardButtonProps = ButtonBaseProps &
  ButtonRequiredIconProps & {
    asChild?: false;
    variant?: Exclude<ButtonVariant, "link">;
    size?: Exclude<ButtonSize, "icon">;
  };

type LinkButtonProps = ButtonBaseProps & {
  asChild?: false;
  variant: "link";
  size?: Exclude<ButtonSize, "icon">;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

type IconOnlyButtonProps = ButtonBaseProps & {
  asChild?: false;
  size: "icon";
  "aria-label": string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

type AsChildButtonProps = ButtonBaseProps & {
  asChild: true;
  leadingIcon?: never;
  trailingIcon?: never;
};

export type ButtonProps =
  | StandardButtonProps
  | LinkButtonProps
  | IconOnlyButtonProps
  | AsChildButtonProps;

export function Button({
  asChild = false,
  className,
  variant,
  size,
  loading = false,
  disabled,
  leadingIcon,
  trailingIcon,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  const isIconOnly = size === "icon";

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
      ) : leadingIcon ? (
        <span
          className="inline-flex shrink-0 items-center justify-center text-current"
          aria-hidden="true"
        >
          {leadingIcon}
        </span>
      ) : null}
      {isIconOnly && loading ? null : children}
      {!loading && trailingIcon ? (
        <span
          className="inline-flex shrink-0 items-center justify-center text-current"
          aria-hidden="true"
        >
          {trailingIcon}
        </span>
      ) : null}
    </button>
  );
}
