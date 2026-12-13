import {
  projectSchema,
  projectPageSchema,
  createProjectSchema,
  patchProjectSchema,
  type CreateProjectInput,
  type PatchProjectInput,
} from "@validators/project.validator";
import { paginationSchema, type Pagination } from "@validators/file.validator";
import { inputIdSchema } from "@validators/auth.validator";
import {
  parseEmpty,
  parseJson,
  validateInput,
} from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { protocolError } from "@errors/ClientError";

const parseProject = (id?: string) => async (response: Response) => {
  const project = await parseJson(projectSchema)(response);

  if (id && project.id !== id) {
    throw protocolError();
  }

  return project;
};

const list = (
  request: ApiRequest,
  pagination: Pagination,
  signal?: AbortSignal,
) => {
  const { limit, offset } = validateInput(paginationSchema, pagination);

  return request(`/projects?limit=${limit}&offset=${offset}`, {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: async (response) => {
      const page = await parseJson(projectPageSchema)(response);

      if (page.limit !== limit || page.offset !== offset) {
        throw protocolError();
      }

      return page;
    },
  });
};

const get = (request: ApiRequest, projectId: string, signal?: AbortSignal) => {
  const id = validateInput(inputIdSchema, projectId);

  return request(`/projects/${id}`, {
    method: "GET",
    policy: "protected",
    status: 200,
    signal,
    parse: parseProject(id),
  });
};

const create = (request: ApiRequest, input: CreateProjectInput) =>
  request("/projects", {
    method: "POST",
    policy: "protected",
    status: 201,
    json: validateInput(createProjectSchema, input),
    parse: parseProject(),
  });

const update = (
  request: ApiRequest,
  projectId: string,
  input: PatchProjectInput,
) => {
  const id = validateInput(inputIdSchema, projectId);

  return request(`/projects/${id}`, {
    method: "PATCH",
    policy: "protected",
    status: 200,
    json: validateInput(patchProjectSchema, input),
    parse: parseProject(id),
  });
};

const remove = (request: ApiRequest, projectId: string) => {
  const id = validateInput(inputIdSchema, projectId);

  return request(`/projects/${id}`, {
    method: "DELETE",
    policy: "protected",
    status: 204,
    parse: parseEmpty,
  });
};

const metadata = { list, get, create, update, remove };

export default metadata;
