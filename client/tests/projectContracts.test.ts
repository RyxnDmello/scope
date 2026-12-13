import { describe, expect, it } from "vitest";

import projectService from "@services/project.service";
import fileService from "@services/file.service";

import { fileSchema } from "@validators/file.validator";
import {
  projectSchema,
  createProjectSchema,
  patchProjectSchema,
} from "@validators/project.validator";

import { file, json, setupClient, failure } from "./fixtures";
import { project, member, memberPage } from "./projectFixtures";

describe("A04 strict project/file contracts", () => {
  it("accepts explicit null or canonical membership, never missing/invalid membership", () => {
    expect(fileSchema.parse(member).projectId).toBe(project.id);
    expect(fileSchema.parse(file).projectId).toBeNull();
    const { projectId: _membership, ...missing } = file;
    expect(fileSchema.safeParse(missing).success).toBe(false);
    expect(fileSchema.safeParse({ ...file, projectId: "" }).success).toBe(
      false,
    );
  });
  it("enforces exact Project DTO, creation and nonempty allowlisted patches", () => {
    expect(projectSchema.parse(project)).toEqual(project);
    expect(projectSchema.safeParse({ ...project, total: 20 }).success).toBe(
      false,
    );
    expect(createProjectSchema.parse({ name: "  Policies  " })).toEqual({
      name: "Policies",
      description: "",
    });
    expect(patchProjectSchema.safeParse({}).success).toBe(false);
    expect(patchProjectSchema.safeParse({ description: "" }).success).toBe(
      true,
    );
    expect(patchProjectSchema.safeParse({ owner: file.id }).success).toBe(
      false,
    );
  });
  it("uses exact metadata endpoints, methods, statuses and bodies", async () => {
    const { client, fetcher } = setupClient(async (url, options) => {
      if (options?.method === "DELETE") {
        return new Response(null, { status: 204 });
      }
      if (String(url).includes("?")) {
        return json({ projects: [project], total: 1, limit: 5, offset: 0 });
      }
      return json(project, options?.method === "POST" ? 201 : 200);
    });
    await projectService.list(client.request, { limit: 5, offset: 0 });
    await projectService.get(client.request, project.id);
    await projectService.create(client.request, { name: " Policies " });
    await projectService.update(client.request, project.id, {
      description: "",
    });
    await projectService.remove(client.request, project.id);
    expect(
      fetcher.mock.calls.map(([url, options]) => [
        new URL(String(url)).pathname + new URL(String(url)).search,
        options?.method,
      ]),
    ).toEqual([
      ["/api/projects?limit=5&offset=0", "GET"],
      ["/api/projects/" + project.id, "GET"],
      ["/api/projects", "POST"],
      ["/api/projects/" + project.id, "PATCH"],
      ["/api/projects/" + project.id, "DELETE"],
    ]);
    expect(JSON.parse(String(fetcher.mock.calls[2][1]?.body))).toEqual({
      name: "Policies",
      description: "",
    });
  });
  it.each([{ id: file.id }, { createdAt: "invalid" }, { owner: file.id }])(
    "rejects mismatched project response %j",
    async (patch) => {
      const { client } = setupClient(async () =>
        json({ ...project, ...patch }),
      );
      await expect(
        projectService.get(client.request, project.id),
      ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    },
  );
  it.each([
    { projects: [project, project], total: 2, limit: 5, offset: 0 },
    { projects: [project], total: 1, limit: 50, offset: 0 },
    { projects: [project], total: 1, limit: 5, offset: 5 },
    { projects: [project], total: 0, limit: 5, offset: 0 },
  ])("rejects inconsistent project page %j", async (page) => {
    const { client } = setupClient(async () => json(page));
    await expect(
      projectService.list(client.request, { limit: 5, offset: 0 }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it.each([
    { ...memberPage(), total: 2 },
    { ...memberPage(), total: 21 },
    { ...memberPage(), limit: 50 },
    { ...memberPage(), offset: 1 },
    memberPage([member, member]),
    memberPage([file]),
    memberPage([{ ...member, projectId: file.id }]),
  ])("rejects incomplete, duplicate or foreign member page", async (page) => {
    const { client } = setupClient(async () => json(page));
    await expect(
      projectService.members(client.request, project.id),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it("returns all 20 members, including every lifecycle state", async () => {
    const states = ["ready", "processing", "failed", "deleting"] as const;
    const files = Array.from({ length: 20 }, (_, index) => ({
      ...member,
      id: (index + 1).toString(16).padStart(24, "0"),
      status: states[index % 4],
    }));
    const { client, fetcher } = setupClient(async () =>
      json(memberPage(files)),
    );
    expect(
      (await projectService.members(client.request, project.id)).files,
    ).toHaveLength(20);
    expect(fetcher.mock.calls[0][0]).toContain("/files?limit=20&offset=0");
  });
  it("keeps root list/upload null-only while member upload requires the requested project", async () => {
    const { client } = setupClient(async () =>
      json({ files: [member], total: 1, limit: 5, offset: 0 }),
    );
    await expect(
      fileService.list(client.request, { limit: 5, offset: 0 }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    const root = setupClient(async () => json(member, 201)).client;
    await expect(
      fileService.upload(root.request, {
        file: new File(["test"], "test.txt"),
      }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    const scoped = setupClient(async () => json(file, 201)).client;
    await expect(
      projectService.upload(scoped.request, project.id, {
        file: new File(["test"], "test.txt"),
      }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it("uploads one member through the project endpoint with native multipart boundary", async () => {
    const { client, fetcher } = setupClient(async () => json(member, 201));
    await projectService.upload(client.request, project.id, {
      file: new File(["hello"], "test.txt"),
      name: "Manual",
      description: "Private",
    });
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toContain("/projects/" + project.id + "/files");
    expect(options?.body).toBeInstanceOf(FormData);
    expect([...(options?.body as FormData).keys()]).toEqual([
      "file",
      "name",
      "description",
    ]);
    expect(new Headers(options?.headers).has("Content-Type")).toBe(false);
  });
  it.each([
    [409, "PROJECT_CAPACITY_REACHED"],
    [409, "PROJECT_NOT_EMPTY"],
    [503, "FILE_CLEANUP_FAILED"],
    [429, "RATE_LIMITED"],
    [504, "OPERATION_TIMEOUT"],
  ] as const)(
    "preserves safe %s/%s failures without mutation replay",
    async (status, code) => {
      const { client, fetcher } = setupClient(async () =>
        failure(code, status),
      );
      await expect(
        projectService.create(client.request, { name: "Test" }),
      ).rejects.toMatchObject({ status, code });
      expect(fetcher).toHaveBeenCalledTimes(1);
    },
  );
});
describe("A04 destructive replacement service", () => {
  const replacement = new File(["new content"], "new.txt", {
    type: "text/plain",
  });
  const replaced = {
    ...member,
    revisionId: "666666666666666666666666",
    mimeType: "text/plain",
    sizeBytes: replacement.size,
  };
  it("uses PATCH with exactly one file and preserves canonical identity despite extension change", async () => {
    const { client, fetcher } = setupClient(async () => json(replaced));
    expect(
      await fileService.replace(client.request, member, { file: replacement }),
    ).toEqual(replaced);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toContain("/files/" + file.id + "/replace");
    expect(options?.method).toBe("PATCH");
    expect([...(options?.body as FormData).keys()]).toEqual(["file"]);
    expect(new Headers(options?.headers).has("Content-Type")).toBe(false);
  });
  it.each([
    { id: project.id },
    { projectId: null },
    { name: "changed" },
    { description: "changed" },
    { createdAt: "2026-01-01T00:00:00.000Z" },
    { revisionId: member.revisionId },
    { status: "failed" },
    { sizeBytes: 1 },
    { mimeType: "application/pdf" },
  ])("rejects replacement inconsistency %j", async (patch) => {
    const { client } = setupClient(async () => json({ ...replaced, ...patch }));
    await expect(
      fileService.replace(client.request, member, { file: replacement }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
  it("rejects replacement metadata overrides before sending", () => {
    const { client, fetcher } = setupClient();
    expect(() =>
      fileService.replace(client.request, member, {
        file: replacement,
        name: "override",
      } as never),
    ).toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
