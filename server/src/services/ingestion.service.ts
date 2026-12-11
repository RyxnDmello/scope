import ingest from "./ingestion/ingest.ts";
import reconcile from "./ingestion/reconcile.ts";
import validateUpload from "./ingestion/validateUpload.ts";
import extractDocument from "./ingestion/extractDocument.ts";

/**
 * Shared index-only ingestion; no query, generation or original-file persistence.
 */
export default {
  ingest,
  reconcile,
  validateUpload,
  extractDocument,
};
