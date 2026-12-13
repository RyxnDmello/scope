import { z } from "zod";

import validator from "@middlewares/validator.middleware";

import { nameSchema, emailSchema, passwordSchema } from "./fields.ts";

/**
 * Defines strict register input with normalized identity fields and unchanged passwords.
 */
export const registerValidatorSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema(15),
});

/**
 * Validates the request body and stores parsed data in typed Express locals.
 */
const registerValidator = validator("body", registerValidatorSchema);

/**
 * Represents the parsed register input owned by the schema.
 */
export type RegisterValidatorSchema = z.infer<typeof registerValidatorSchema>;

export default registerValidator;
