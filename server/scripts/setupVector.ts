import vectorService from "@services/vector.service";

/** Operator-invoked non-destructive setup; never imported by the application. */
try {
  await vectorService.setupVectorCollection();

  console.info("Vector collection and required indexes ready");
} catch {
  console.error("Vector setup failed; check connectivity and compatibility");
  process.exitCode = 1;
}
