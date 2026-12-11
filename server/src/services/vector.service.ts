import {
  setupVectorCollection,
  verifyVectorCollection,
} from "./vector/compatibility.ts";

import {
  upsertPoints,
  deletePoints,
  createVectorPoints,
} from "./vector/persistence.ts";

import retrieve from "./vector/retrieve.ts";

/**
 * Derived index operations; MongoDB remains the authorization authority.
 */
export default {
  retrieve,
  upsertPoints,
  deletePoints,
  createVectorPoints,
  setupVectorCollection,
  verifyVectorCollection,
};
