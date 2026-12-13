import { beforeEach, describe, expect, it, vi } from "vitest";

import User from "@models/user.model";
import Project from "@models/project.model";
import File from "@models/file.model";
import Session from "@models/session.model";

import ingestionService from "@services/ingestion.service";

import initialize from "@config/init.config";
import connectMongo from "@config/mongo.config";
import { pingQdrant } from "@config/qdrant.config";

vi.mock("@config/document.config", () => ({ loadDocumentLibraries: vi.fn() }));
vi.mock("@services/ingestion.service", () => ({
  default: { reconcile: vi.fn() },
}));

vi.mock("@config/mongo.config", () => ({ default: vi.fn() }));
vi.mock("@config/qdrant.config", () => ({ pingQdrant: vi.fn() }));

beforeEach(() => {
  vi.restoreAllMocks();
  vi.mocked(connectMongo).mockResolvedValue(undefined);
  vi.mocked(pingQdrant).mockResolvedValue(undefined);
  vi.spyOn(Project, "diffIndexes").mockResolvedValue({
    toCreate: [],
    toDrop: [],
  });
  vi.spyOn(File, "diffIndexes").mockResolvedValue({ toCreate: [], toDrop: [] });
  vi.mocked(ingestionService.reconcile).mockResolvedValue(undefined);
  vi.spyOn(User, "diffIndexes").mockResolvedValue({ toCreate: [], toDrop: [] });
  vi.spyOn(Session, "diffIndexes").mockResolvedValue({
    toCreate: [],
    toDrop: [],
  });
});

describe("read-only startup index verification", () => {
  it("accepts required indexes without any collection or index writes", async () => {
    const createUser = vi.spyOn(User, "createCollection");
    const createSession = vi.spyOn(Session, "createIndexes");

    await initialize();

    expect(User.diffIndexes).toHaveBeenCalledOnce();
    expect(Session.diffIndexes).toHaveBeenCalledOnce();
    expect(createUser).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it.each(["user", "session", "file", "project"])(
    "refuses missing or incompatible %s indexes",
    async (model) => {
      vi.mocked(
        model === "user"
          ? User.diffIndexes
          : model === "session"
            ? Session.diffIndexes
            : model === "project"
              ? Project.diffIndexes
              : File.diffIndexes,
      ).mockResolvedValue({ toCreate: [{ token: 1 }], toDrop: [] });

      await expect(initialize()).rejects.toThrow("run npm run db:setup");
    },
  );

  it("preserves unrelated indexes", async () => {
    vi.mocked(User.diffIndexes).mockResolvedValue({
      toCreate: [],
      toDrop: ["unrelated"],
    });

    await expect(initialize()).resolves.toBeUndefined();
  });

  it("does not inspect indexes before dependency readiness", async () => {
    vi.mocked(pingQdrant).mockRejectedValue(new Error("unavailable"));

    await expect(initialize()).rejects.toThrow("unavailable");
    expect(User.diffIndexes).not.toHaveBeenCalled();
  });
});
