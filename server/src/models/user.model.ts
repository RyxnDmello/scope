import { Schema, model, type Types } from "mongoose";

import { emailSchema, nameSchema } from "@validators/auth/fields";

import { VALIDATION_MESSAGES } from "@constants/validation";

/**
 * Represents a canonical user document with an ObjectId identity and timestamps.
 */
export interface UserSchema {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Defines normalized account fields and excludes password hashes from ordinary reads.
 *
 * Email uniqueness is enforced by the explicit index below.
 */
const userSchema = new Schema<UserSchema>(
  {
    name: {
      type: String,
      required: [true, VALIDATION_MESSAGES.NAME_REQUIRED],
      trim: true,
      validate: {
        validator: (value: string) => nameSchema.safeParse(value).success,
        message: VALIDATION_MESSAGES.NAME_LENGTH,
      },
    },
    email: {
      type: String,
      required: [true, VALIDATION_MESSAGES.EMAIL_REQUIRED],
      lowercase: true,
      trim: true,
      maxlength: [254, VALIDATION_MESSAGES.EMAIL_LENGTH],
      validate: {
        validator: (value: string) => emailSchema.safeParse(value).success,
        message: VALIDATION_MESSAGES.EMAIL_INVALID,
      },
    },
    password: {
      type: String,
      required: [true, "Password Hash Must Be Provided"],
      select: false,
    },
  },
  {
    timestamps: true,
    autoIndex: false,
    autoCreate: false,
  },
);

userSchema.index(
  {
    email: 1,
  },
  {
    unique: true,
  },
);

/**
 * Provides persistence operations for canonical user accounts.
 */
const User = model<UserSchema>("user", userSchema);

export default User;
