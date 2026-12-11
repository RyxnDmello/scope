import { QdrantClient } from "@qdrant/js-client-rest";

import env from "@constants/environment";

/**
 * Configures a bounded client without constructor-time network activity.
 */
const qdrant = new QdrantClient({
  url: env.QDRANT.QDRANT_URL,
  timeout: 5000,
  checkCompatibility: false,
});

/**
 * Reads collection metadata to check connectivity without creating collections.
 */
export const pingQdrant = async () => {
  const { verifyVectorCollection } =
    await import("@services/vector/compatibility");

  await verifyVectorCollection();
};

export default qdrant;
