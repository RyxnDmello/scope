import { z } from "zod";

export const canonicalIdSchema = z.string().regex(/^[a-f0-9]{24}$/);

export const inputIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/)
  .transform((value) => value.toLowerCase());

const nameSchema = z
  .string()
  .trim()
  .refine((value) => [...value].length >= 1 && [...value].length <= 100);

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(254)
  .pipe(z.email());

const passwordSchema = (minimum: number) =>
  z
    .string()
    .max(256)
    .refine(
      (value) => [...value].length >= minimum && [...value].length <= 128,
    );

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: passwordSchema(1),
});

export const registerSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema(15),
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
