import assert from "node:assert/strict";
import mongoose from "mongoose";

// Independent service-only connection: no app initialization or HTTP listener.
assert.ok(process.send, "Transaction helper requires parent IPC");
const { default: connect } = await import("../dist/config/mongo.config.js");
const { default: Project } = await import("../dist/models/project.model.js");
const { default: File } = await import("../dist/models/file.model.js");
const { default: reserve } =
  await import("../dist/services/project/reserve.js");
const { default: remove } = await import("../dist/services/project/remove.js");
const { createOperation } = await import("../dist/utils/operation.js");
let release;
let held = false;
let attempts = 0;
let creates = [];
process.on("message", async (message) => {
  if (message.release) {
    release?.();
    return;
  }
  if (!message.run) return;
  const input = message.run;
  const operation = createOperation(30000);
  try {
    await connect();
    const transaction = mongoose.connection.transaction.bind(
      mongoose.connection,
    );
    mongoose.connection.transaction = async (callback, options) => {
      const result = await transaction(async (...args) => {
        attempts++;
        return callback(...args);
      }, options);
      if (input.lostAck)
        throw Error("Controlled settled commit acknowledgement loss");
      return result;
    };
    const find = Project.findOne.bind(Project);
    Project.findOne = (...args) => {
      const query = find(...args);
      const execute = query.exec.bind(query);
      query.exec = async (...values) => {
        const result = await execute(...values);
        if (input.barrier && !held) {
          held = true;
          const wait = new Promise((resolve) => {
            release = resolve;
          });
          process.send({ barrier: true });
          await wait;
        }
        return result;
      };
      return query;
    };
    const create = File.create.bind(File);
    File.create = async (...args) => {
      creates.push(
        args[0].map((row) => ({
          id: String(row._id),
          revision: String(row.revisionId),
        })),
      );
      if (input.rollback) throw Error("Controlled child write failure");
      return create(...args);
    };
    if (input.action === "delete") await remove(input.user, input.project);
    else
      await reserve(
        input.user,
        input.project,
        new mongoose.Types.ObjectId(input.file),
        new mongoose.Types.ObjectId(input.revision),
        {
          name: "Transaction structural fixture.txt",
          description: "",
          mimeType: "text/plain",
          bytes: Buffer.from("structural fixture"),
        },
        operation,
      );
    process.send({ result: { status: "PASS", attempts, creates } });
  } catch (error) {
    process.send({
      result: {
        status: "REJECTED",
        code: error.code,
        reason: String(error.message).slice(0, 150),
        attempts,
        creates,
      },
    });
  } finally {
    operation.dispose();
    await mongoose.disconnect();
    process.disconnect();
  }
});
process.send({ ready: true });
