import { z } from "zod";

import validator from "@middlewares/validator.middleware";

import { emailSchema, passwordSchema } from "./fields.ts";

/**
 * Defines strict login input with normalized identity fields and unchanged passwords.
 */
export const loginValidatorSchema = z.strictObject({
  email: emailSchema,
  password: passwordSchema(1),
});

/**
 * Validates the request body and stores parsed data in typed Express locals.
 */
const loginValidator = validator("body", loginValidatorSchema);

/**
 * Represents the parsed login input owned by the schema.
 */
export type LoginValidatorSchema = z.infer<typeof loginValidatorSchema>;

export default loginValidator;
