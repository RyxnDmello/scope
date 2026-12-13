import { vi } from "vitest";
import { Types } from "mongoose";

import { matchesFilter, scalarQuery } from "./query.ts";

import File, { type FileSchema } from "@models/file.model";

type Filter = Record<string, unknown>;
type Update = { $set?: Partial<FileSchema> };

/** Test-only datastore boundary: real model validation, explicit predicate matching. */
export const fileStore = () => {
  const records = new Map<string, FileSchema>();
  const calls: { method: string; filter: Filter; update?: Update }[] = [];
  const matches = matchesFilter;
  const one = (filter: Filter) =>
    [...records.values()].find((record) => matches(record, filter)) ?? null;
  const query = (filter: Filter, many: boolean) => {
    let order: Record<string, number> = {};
    let limit = Infinity,
      offset = 0;
    const chain = {
      sort: (value: Record<string, number>) => {
        order = value;
        return chain;
      },
      read: () => chain,
      readConcern: () => chain,
      maxTimeMS: () => chain,
      skip: (value: number) => {
        offset = value;

        return chain;
      },
      limit: (value: number) => {
        limit = value;

        return chain;
      },
      lean: async () =>
        many
          ? [...records.values()]
              .filter((record) => matches(record, filter))
              .sort((a, b) => {
                for (const [key, direction] of Object.entries(order)) {
                  const left = a[key as keyof FileSchema],
                    right = b[key as keyof FileSchema];
                  const difference =
                    left instanceof Date && right instanceof Date
                      ? left.getTime() - right.getTime()
                      : String(left).localeCompare(String(right));
                  if (difference) return difference * direction;
                }
                return 0;
              })
              .slice(offset, offset + limit)
              .map((record) => ({ ...record }))
          : one(filter)
            ? { ...one(filter)! }
            : null,
    };

    return chain;
  };
  vi.spyOn(File, "create").mockImplementation((async (
    data: Record<string, unknown>,
  ) => {
    const input = Array.isArray(data) ? data[0] : data;
    const model = new File(input);
    await model.validate();

    const record = {
      ...model.toObject(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as FileSchema;
    records.set(record._id.toHexString(), record);
    calls.push({ method: "create", filter: input });

    return Array.isArray(data) ? [model] : model;
  }) as never);

  vi.spyOn(File, "findOne").mockImplementation(((filter: Filter) => {
    calls.push({ method: "findOne", filter });

    return query(filter, false);
  }) as never);
  vi.spyOn(File, "find").mockImplementation(((filter: Filter) => {
    calls.push({ method: "find", filter });

    return query(filter, true);
  }) as never);
  vi.spyOn(File, "countDocuments").mockImplementation(((filter: Filter) =>
    scalarQuery(
      [...records.values()].filter((record) => matches(record, filter)).length,
    )) as never);
  vi.spyOn(File, "exists").mockImplementation(((filter: Filter) =>
    scalarQuery(one(filter) ? { _id: one(filter)!._id } : null)) as never);
  vi.spyOn(File, "updateOne").mockImplementation((async (
    filter: Filter,
    update: Update,
  ) => {
    calls.push({ method: "updateOne", filter, update });
    const record = one(filter);

    if (record) {
      Object.assign(record, update.$set);
    }

    return {
      acknowledged: true,
      matchedCount: record ? 1 : 0,
      modifiedCount: record ? 1 : 0,
    };
  }) as never);
  vi.spyOn(File, "findOneAndUpdate").mockImplementation(((
    filter: Filter,
    update: Update,
  ) => {
    calls.push({ method: "findOneAndUpdate", filter, update });
    const record = one(filter);

    if (record) {
      Object.assign(record, update.$set);
    }

    return query(filter, false);
  }) as never);
  vi.spyOn(File, "deleteOne").mockImplementation((async (filter: Filter) => {
    calls.push({ method: "deleteOne", filter });
    const record = one(filter);

    if (record) {
      records.delete(record._id.toHexString());
    }

    return { acknowledged: true, deletedCount: record ? 1 : 0 };
  }) as never);
  const seed = (user: string, fields: Partial<FileSchema> = {}) => {
    const record: FileSchema = {
      _id: new Types.ObjectId(),
      user: new Types.ObjectId(user),
      project: null,
      name: "Synthetic",
      description: "",
      status: "ready",
      recoveryRequired: false,
      revisionId: new Types.ObjectId(),
      mimeType: "text/plain",
      sizeBytes: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...fields,
    };
    records.set(record._id.toHexString(), record);

    return record;
  };

  return { records, calls, seed };
};
