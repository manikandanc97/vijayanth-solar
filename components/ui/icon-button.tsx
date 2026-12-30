import type { ButtonProps } from "@/components/ui/button";
import { Button } from "@/components/ui/button";

export interface IconButtonProps extends Omit<
  ButtonProps,
  "size" | "leadingIcon" | "trailingIcon"
> {
  "aria-label": string;
}

export function IconButton({ ...props }: IconButtonProps) {
  return <Button size="icon" {...props} />;
}
