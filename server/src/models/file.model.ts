import { Schema, model, type Types } from "mongoose";

import { fileNameSchema, descriptionSchema } from "@validators/file/fields";

/**
 * Represents the canonical document lifecycle state.
 */
export type FileStatus = "processing" | "ready" | "failed" | "deleting";

/**
 * Identifies the two supported document media types.
 */
export type FileMimeType = "application/pdf" | "text/plain";

/**
 * Represents canonical metadata without document bytes or extracted text.
 *
 * The internal recovery marker preserves uncertainty across process restarts.
 */
export interface FileSchema {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  project: null;
  name: string;
  description: string;
  status: FileStatus;
  revisionId: Types.ObjectId;
  recoveryRequired: boolean;
  mimeType: FileMimeType;
  sizeBytes: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Enforces metadata bounds, immutable ownership and revision identity.
 *
 * PLAN 01 membership is explicitly null; collection and index setup is manual.
 */
const fileSchema = new Schema<FileSchema>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      immutable: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      default: null,
      validate: {
        validator: (value: unknown) => value === null,
        message: "Project Must Be Null",
      },
    },
    name: {
      type: String,
      required: true,
      trim: true,
      validate: (value: string) => fileNameSchema.safeParse(value).success,
    },
    description: {
      type: String,
      default: "",
      validate: (value: string) => descriptionSchema.safeParse(value).success,
    },
    status: {
      type: String,
      required: true,
      enum: ["processing", "ready", "failed", "deleting"],
    },
    recoveryRequired: {
      type: Boolean,
      required: true,
      default: false,
    },
    revisionId: {
      type: Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["application/pdf", "text/plain"],
      immutable: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
      immutable: true,
    },
  },
  {
    timestamps: true,
    autoIndex: false,
    autoCreate: false,
    strict: "throw",
  },
);

fileSchema.index({
  user: 1,
  project: 1,
  createdAt: -1,
  _id: -1,
});

/**
 * Provides canonical file persistence; Qdrant remains a derived index.
 */
const File = model<FileSchema>("file", fileSchema);

export default File;
