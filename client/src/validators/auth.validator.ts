import { z } from "zod";

export const canonicalIdSchema = z.string().regex(/^[a-f0-9]{24}$/);

export const inputIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/)
  .transform((value) => value.toLowerCase());

const nameSchema = z
  .string({ error: "Enter your name." })
  .trim()
  .refine((value) => [...value].length >= 1, { error: "Enter your name." })
  .refine((value) => [...value].length <= 100, {
    error: "Your name cannot exceed 100 characters.",
  });

const emailSchema = z
  .string({ error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .min(1, { error: "Enter your email address." })
  .max(254, { error: "Your email address cannot exceed 254 characters." })
  .pipe(
    z.email({
      error: "Enter a valid email address, such as name@example.com.",
    }),
  );

const registrationPasswordMinimum = 15;
const passwordMaximum = 128;
const passwordSchemaMaximum = 256;
export const registrationPasswordHelp = `Use ${registrationPasswordMinimum}–${passwordMaximum} characters. Spaces are preserved.`;
const passwordMaximumMessage = `Your password cannot exceed ${passwordMaximum} characters.`;

const passwordSchema = (minimum: number) =>
  z
    .string({ error: "Enter your password." })
    .max(passwordSchemaMaximum, { error: passwordMaximumMessage })
    .superRefine((value, context) => {
      const length = [...value].length;
      // Zod already reports the outer ceiling; avoid a duplicate issue.
      if (length > passwordSchemaMaximum) return;
      const message =
        length === 0
          ? "Enter your password."
          : length < minimum
            ? `Your password must contain at least ${minimum} characters.`
            : length > passwordMaximum
              ? passwordMaximumMessage
              : undefined;
      if (message) context.addIssue({ code: "custom", message });
    });

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: passwordSchema(1),
});

export const registerSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema(registrationPasswordMinimum),
});

export const userSchema = z.strictObject({
  id: canonicalIdSchema,
  name: nameSchema,
  email: emailSchema,
});

export const authSchema = z.strictObject({
  user: userSchema,
  accessToken: z.string().min(1),
});

export type PublicUser = z.infer<typeof userSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type AuthResponse = z.infer<typeof authSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;
