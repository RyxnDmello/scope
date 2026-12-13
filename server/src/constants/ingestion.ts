/**
 * Initial process-local operating bounds, not measured throughput promises.
 */
export const UPLOAD_ATTEMPTS = 10;
export const EMBEDDING_RETRIES = 2;
export const VECTOR_BATCH_SIZE = 64;
export const EMBEDDING_BATCH_SIZE = 16;
export const RECONCILIATION_LIMIT = 100;
export const GLOBAL_INGESTION_SLOTS = 2;
export const UPLOAD_RATE_WINDOW_MS = 15 * 60 * 1000;
