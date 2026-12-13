import { Schema, model, type Types } from "mongoose";

import { fileNameSchema, descriptionSchema } from "@validators/file/fields";

/** Canonical private collection metadata; membership belongs on File. */
export interface ProjectSchema {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Enforces metadata bounds without creating collections or indexes on import. */
const projectSchema = new Schema<ProjectSchema>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      immutable: true,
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
  },
  {
    timestamps: true,
    autoIndex: false,
    autoCreate: false,
    strict: "throw",
  },
);

projectSchema.index({
  user: 1,
  createdAt: -1,
  _id: -1,
});

/** Provides canonical private project persistence without reverse membership. */
const Project = model<ProjectSchema>("project", projectSchema);

export default Project;
