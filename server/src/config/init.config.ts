import connectMongo from "./mongo.config.ts";
import { pingQdrant } from "./qdrant.config.ts";

import User from "@models/user.model";
import File from "@models/file.model";
import Project from "@models/project.model";
import Session from "@models/session.model";

import ingestionService from "@services/ingestion.service";

import { loadDocumentLibraries } from "./document.config.ts";

/**
 * Connects stores and verifies model-declared indexes before the server listens.
 *
 * @returns A promise that resolves when startup prerequisites are ready.
 * @throws An error if any dependency or required index is unavailable.
 */
const initialize = async () => {
  await connectMongo();
  await pingQdrant();

  const differences = await Promise.all([
    User.diffIndexes(),
    File.diffIndexes(),
    Project.diffIndexes(),
    Session.diffIndexes(),
  ]);

  if (differences.some((difference) => difference.toCreate.length > 0)) {
    throw new Error(
      "Required indexes unavailable; run npm run db:setup explicitly",
    );
  }

  await loadDocumentLibraries();

  await ingestionService.reconcile();
};

export default initialize;
