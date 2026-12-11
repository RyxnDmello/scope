import { Schema, model, type Types } from "mongoose";

/**
 * Represents a persisted refresh session, its owner and explicit expiry/cleanup dates.
 */
export interface SessionSchema {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  token: string;
  expiresAt: Date;
  deletesAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Defines ObjectId ownership and stores only the keyed refresh-token digest.
 *
 * TTL cleanup is asynchronous; services enforce expiresAt explicitly.
 */
const sessionSchema = new Schema<SessionSchema>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: [true, "User ID Must Be Provided"],
    },
    token: {
      type: String,
      required: true,
      select: false,
      match: [/^[a-f0-9]{64}$/, "Token Must Be A Valid HMAC-SHA256 Hash"],
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    deletesAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    autoIndex: false,
    autoCreate: false,
  },
);

sessionSchema.index(
  {
    token: 1,
  },
  {
    unique: true,
  },
);

sessionSchema.index({
  user: 1,
});

sessionSchema.index(
  {
    deletesAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);

sessionSchema.pre("validate", function () {
  if (this.deletesAt < this.expiresAt) {
    this.invalidate(
      "deletesAt",
      "Session Cleanup Must Be On Or After Its Expiry",
    );
  }
});

/**
 * Provides persistence operations for refresh sessions and atomic token rotation.
 */
const Session = model<SessionSchema>("session", sessionSchema);

export default Session;
