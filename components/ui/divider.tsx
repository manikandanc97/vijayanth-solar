import { cn } from "@/lib/utils/cn";

export interface DividerProps {
  surface?: "light" | "dark";
  className?: string;
}

export function Divider({ surface = "light", className }: DividerProps) {
  return (
    <hr
      className={cn(
        "w-full border-0 border-t",
        surface === "dark" ? "border-border-dark" : "border-subtle",
        className,
      )}
    />
  );
}
