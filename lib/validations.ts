import { z } from "zod";

export const priorityValues = ["LOW", "MEDIUM", "HIGH"] as const;

export const todoInput = z.object({
  title: z
    .string()
    .trim()
    .min(1, "A todo needs a title.")
    .max(80, "Keep it under 80 characters."),
  priority: z.enum(priorityValues).default("MEDIUM"),
});

export type TodoInput = z.infer<typeof todoInput>;

export function priorityFromForm(value: FormDataEntryValue | null): TodoInput["priority"] {
  return priorityValues.includes(value as (typeof priorityValues)[number])
    ? (value as TodoInput["priority"])
    : "MEDIUM";
}
