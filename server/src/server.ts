import type { Server } from "node:http";

import app from "@/app";

import initialize from "@config/init.config";
import shutdown, { stopping } from "@config/shutdown.config";

import env from "@constants/environment";

const { PORT, HOST } = env.GLOBAL;

let server: Server | undefined;

process.once("SIGINT", () => {
  void shutdown(server);
});

process.once("SIGTERM", () => {
  void shutdown(server);
});

try {
  await initialize();

  if (stopping) process.exit(0);

  server = app.listen(PORT, HOST);

  server.once("listening", () => {
    console.info(`Scope API Active | ${PORT}`);
  });

  server.once("error", () => {
    console.error("Scope API Failed To Start");
    void shutdown(server, true);
  });
} catch (e) {
  console.log(e)
  console.error("Scope API Failed To Start");
  await shutdown(server, true);
}
