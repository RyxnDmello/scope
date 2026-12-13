import { describe, it, expect, vi } from "vitest";
import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";

describe("explicit secure cookie configuration", () => {
  it("sets and clears Secure cookies with matching options under HTTPS configuration", async () => {
    vi.resetModules();
    process.env.COOKIE_SECURE = "true";
    try {
      const { setCookie, removeCookie } = await import("@utils/cookie");
      const app = express();
      app.use(cookieParser("03".repeat(32)));
      app.get("/set", (_req, res) => {
        setCookie(res, "scope_refresh", "a".repeat(43));
        res.end();
      });
      app.get("/clear", (_req, res) => {
        removeCookie(res, "scope_refresh");
        res.end();
      });
      for (const route of ["/set", "/clear"]) {
        const response = await request(app).get(route);
        const header = response.headers["set-cookie"]?.[0];
        expect(header).toContain("Secure");
        expect(header).toContain("HttpOnly");
        expect(header).toContain("SameSite=Strict");
        expect(header).toContain("Path=/");
      }
    } finally {
      process.env.COOKIE_SECURE = "false";
      vi.resetModules();
    }
  });
});
