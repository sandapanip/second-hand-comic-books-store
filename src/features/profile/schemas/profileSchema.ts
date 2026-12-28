import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters.")
    .max(80, "Full name must be 80 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be 30 characters or fewer.")
    .refine(
      (value) => value === "" || /^[+()\d\s.-]+$/.test(value),
      "Enter a valid phone number.",
    ),
  bio: z
    .string()
    .trim()
    .max(300, "Bio must be 300 characters or fewer."),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
