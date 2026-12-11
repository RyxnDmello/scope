import create from "./session/create.ts";
import refresh from "./session/refresh.ts";
import remove from "./session/remove.ts";

/**
 * Groups persisted session creation, rotation and revocation operations.
 */
export default {
  create,
  remove,
  refresh,
};
