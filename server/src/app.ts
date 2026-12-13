import cors from "cors";
import helmet from "helmet";
import express from "express";
import cookieParser from "cookie-parser";

import env from "@constants/environment";

import authRoutes from "@routes/auth.routes";
import projectRoutes from "@routes/project.routes";
import fileRoutes from "@routes/file.routes";
import healthRoutes from "@routes/health.routes";

import onError from "@middlewares/onError.middleware";
import notFound from "@middlewares/notFound.middleware";

import ApiError from "@errors/ApiError";

/**
 * Configures the Express application and its public API routes.
 *
 * Importing this module never connects stores, creates indexes or listens.
 * Dependency initialization belongs to the server entry point.
 */
const app = express();

app.disable("x-powered-by");
app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin === env.GLOBAL.CLIENT_ORIGIN ||
        (!env.GLOBAL.PRODUCTION && env.GLOBAL.CLIENT_ORIGIN === "*")
      ) {
        callback(null, true);
      } else {
        callback(new ApiError("Origin not allowed", "FORBIDDEN"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);

app.use(express.json({ limit: "16kb" }));
app.use(cookieParser(env.SECRET.REFRESH_TOKEN_COOKIE_SECRET));

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/health", healthRoutes);

app.use(notFound);
app.use(onError);

export default app;
