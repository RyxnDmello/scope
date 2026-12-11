import { Router } from "express";

import { _health } from "@controllers/health.controller";

/** Defines the public dependency-readiness route under /api/health. */
const router = Router();

router.get("/", _health);

export default router;
