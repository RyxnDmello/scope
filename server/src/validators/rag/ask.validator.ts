import { z } from "zod";

import validator from "@middlewares/validator.middleware";

/** Question-only input, using the existing Unicode code-point convention. */
export const askSchema = z.strictObject({
  question: z
    .string()
    .trim()
    .min(1)
    .refine((value) => [...value].length <= 2000),
});

const askValidator = validator("body", askSchema);

export type AskRequest = z.infer<typeof askSchema>;

export default askValidator;
