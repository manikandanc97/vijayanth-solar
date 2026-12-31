import { z } from "zod";

export const adminLoginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Enter your username.")
    .max(64, "Invalid username or password."),
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(256, "Invalid username or password."),
  next: z.string().optional(),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
