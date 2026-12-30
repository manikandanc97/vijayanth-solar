import type { VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import type { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";

export interface IconButtonProps
  extends
    Omit<ComponentPropsWithoutRef<"button">, "color">,
    Omit<VariantProps<typeof buttonVariants>, "size"> {
  "aria-label": string;
  loading?: boolean;
}

export function IconButton({ ...props }: IconButtonProps) {
  return <Button size="icon" {...props} />;
}
