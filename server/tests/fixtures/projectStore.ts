import mongoose, { Types } from "mongoose";
import { vi } from "vitest";

import Project, { type ProjectSchema } from "@models/project.model";

import type { fileStore } from "./fileStore.ts";
import { matchesFilter, scalarQuery } from "./query.ts";

/** Synthetic persistence adapter with observable predicates and rollback. */
export const projectStore = (files: ReturnType<typeof fileStore>) => {
  const records = new Map<string, ProjectSchema>();
  const calls: {
    method: string;
    filter: Record<string, unknown>;
    update?: unknown;
  }[] = [];
  const one = (filter: Record<string, unknown>) =>
    [...records.values()].find((record) => matchesFilter(record, filter));
  const query = (filter: Record<string, unknown>, many = false) => {
    let offset = 0,
      limit = Infinity,
      order: Record<string, number> = {};
    const chain = {
      read: () => chain,
      readConcern: () => chain,
      maxTimeMS: () => chain,
      sort: (value: Record<string, number>) => {
        order = value;
        return chain;
      },
      skip: (value: number) => {
        offset = value;
        return chain;
      },
      limit: (value: number) => {
        limit = value;
        return chain;
      },
      lean: async () => {
        const rows = [...records.values()]
          .filter((item) => matchesFilter(item, filter))
          .sort((a, b) => {
            for (const [key, direction] of Object.entries(order)) {
              const left = a[key as keyof ProjectSchema],
                right = b[key as keyof ProjectSchema];
              const difference =
                left instanceof Date && right instanceof Date
                  ? left.getTime() - right.getTime()
                  : String(left).localeCompare(String(right));
              if (difference) return difference * direction;
            }
            return 0;
          });
        return many
          ? rows.slice(offset, offset + limit).map((item) => ({ ...item }))
          : rows[0]
            ? { ...rows[0] }
            : null;
      },
    };
    return chain;
  };

  vi.spyOn(Project, "create").mockImplementation((async (data: object) => {
    const model = new Project(data);
    await model.validate();
    const record = {
      ...model.toObject(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    records.set(String(record._id), record);
    calls.push({ method: "create", filter: { ...data } });
    return record;
  }) as never);
  vi.spyOn(Project, "findOne").mockImplementation(((
    filter: Record<string, unknown>,
  ) => {
    calls.push({ method: "findOne", filter });
    return query(filter);
  }) as never);
  vi.spyOn(Project, "find").mockImplementation(((
    filter: Record<string, unknown>,
  ) => {
    calls.push({ method: "find", filter });
    return query(filter, true);
  }) as never);
  vi.spyOn(Project, "countDocuments").mockImplementation(((
    filter: Record<string, unknown>,
  ) =>
    scalarQuery(
      [...records.values()].filter((item) => matchesFilter(item, filter))
        .length,
    )) as never);
  vi.spyOn(Project, "exists").mockImplementation(((
    filter: Record<string, unknown>,
  ) => scalarQuery(one(filter) ? { _id: one(filter)!._id } : null)) as never);
  vi.spyOn(Project, "updateOne").mockImplementation((async (
    filter: Record<string, unknown>,
    update: { $set: object },
  ) => {
    calls.push({ method: "updateOne", filter, update });
    const record = one(filter);
    const modified =
      record &&
      Object.entries(update.$set).some(([key, value]) =>
        record[key as keyof ProjectSchema] instanceof Date &&
        value instanceof Date
          ? (record[key as keyof ProjectSchema] as Date).getTime() !==
            value.getTime()
          : String(record[key as keyof ProjectSchema]) !== String(value),
      );
    if (record) Object.assign(record, update.$set);
    return {
      acknowledged: true,
      matchedCount: record ? 1 : 0,
      modifiedCount: modified ? 1 : 0,
    };
  }) as never);
  vi.spyOn(Project, "findOneAndUpdate").mockImplementation(((
    filter: Record<string, unknown>,
    update: { $set: object },
  ) => {
    const record = one(filter);
    if (record) Object.assign(record, update.$set);
    return query(record ? { _id: record._id } : { _id: "missing" });
  }) as never);
  vi.spyOn(Project, "deleteOne").mockImplementation((async (
    filter: Record<string, unknown>,
  ) => {
    calls.push({ method: "deleteOne", filter });
    const record = one(filter);
    if (record) records.delete(String(record._id));
    return { acknowledged: true, deletedCount: record ? 1 : 0 };
  }) as never);

  const transaction = vi
    .spyOn(mongoose.connection, "transaction")
    .mockImplementation((async (callback: () => Promise<unknown>) => {
      const beforeProjects = new Map(
        [...records].map(([id, row]) => [id, { ...row }]),
      );
      const beforeFiles = new Map(
        [...files.records].map(([id, row]) => [id, { ...row }]),
      );
      try {
        return await callback();
      } catch (error) {
        records.clear();
        beforeProjects.forEach((row, id) => records.set(id, row));
        files.records.clear();
        beforeFiles.forEach((row, id) => files.records.set(id, row));
        throw error;
      }
    }) as never);

  const seed = (userId: string, fields: Partial<ProjectSchema> = {}) => {
    const record: ProjectSchema = {
      _id: new Types.ObjectId(),
      user: new Types.ObjectId(userId),
      name: "Synthetic project",
      description: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      ...fields,
    };
    records.set(String(record._id), record);
    return record;
  };

  return { records, calls, seed, transaction };
};

/** Explicit barriers control ordering without timing sleeps. */
export const deferred = <T = void>() => {
  let resolve!: (value: T | PromiseLike<T>) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};
