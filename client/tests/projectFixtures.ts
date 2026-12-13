import type { FileDto } from "@validators/file.validator";

import { file } from "./fixtures";

export const project = {
  id: "555555555555555555555555",
  name: "Policies",
  description: "",
  createdAt: file.createdAt,
  updatedAt: file.updatedAt,
};

export const member: FileDto = { ...file, projectId: project.id };

export const memberPage = (files: FileDto[] = [member]) => ({
  files,
  total: files.length,
  limit: 20,
  offset: 0,
});
