import {
  setupVectorCollection,
  verifyVectorCollection,
} from "./vector/compatibility.ts";

import {
  upsertPoints,
  deletePoints,
  createVectorPoints,
} from "./vector/persistence.ts";

/**
 * Derived index operations; MongoDB remains the authorization authority.
 */
export default {
  upsertPoints,
  deletePoints,
  createVectorPoints,
  setupVectorCollection,
  verifyVectorCollection,
};
