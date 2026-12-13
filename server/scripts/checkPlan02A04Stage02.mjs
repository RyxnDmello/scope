import assert from "node:assert/strict";
import net from "node:net";
import tls from "node:tls";
import http from "node:http";
import https from "node:https";
import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";

let sideEffects = 0;
const forbidden = () => {
  sideEffects++;
  throw Error("Forbidden import-time side effect");
};
net.Socket.prototype.connect = forbidden;
net.Server.prototype.listen = forbidden;
tls.connect = forbidden;
http.request = forbidden;
https.request = forbidden;
childProcess.spawn = forbidden;
childProcess.fork = forbidden;
childProcess.execFileSync = forbidden;
globalThis.fetch = forbidden;
syncBuiltinESMExports();

const originalLive = process.env.SCOPE_PLAN02_A04_LIVE;
delete process.env.SCOPE_PLAN02_A04_LIVE;
const coordinator = await import("./acceptancePlan02A04Stage02.mjs");
const sourceIdentity = coordinator.identity();
assert.ok(sourceIdentity.length > 0);
assert.ok(
  sourceIdentity.every((entry) => /^(server|client)\//.test(entry.path)),
);
assert.ok(sourceIdentity.some((entry) => entry.path.startsWith("server/src/")));
assert.ok(sourceIdentity.some((entry) => entry.path.startsWith("client/src/")));
await assert.rejects(
  coordinator.createCampaign("guard-test"),
  /Explicit owner-approved runtime opt-in/,
);
process.env.SCOPE_PLAN02_A04_WORKER = "approved";
await assert.rejects(
  import("./acceptancePlan02A04Worker.mjs"),
  /coordinator IPC channel/,
);
assert.equal(sideEffects, 0);
if (originalLive === undefined) delete process.env.SCOPE_PLAN02_A04_LIVE;
else process.env.SCOPE_PLAN02_A04_LIVE = originalLive;
console.log(
  "PASS A04 coordinator import safety, explicit-live refusal and worker IPC refusal; zero network/listener/process activity",
);
