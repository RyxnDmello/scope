import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

describe("client import and static-render purity", () => {
  it("imports application boundaries and renders neutral provider without network or durable writes", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:8080/api");
    const fetcher = vi.fn(() => {
      throw new Error("Forbidden real network");
    });

    vi.stubGlobal("fetch", fetcher);
    const storage = vi.spyOn(Storage.prototype, "setItem");

    await import("@services/auth.service");
    await import("@services/file.service");
    await import("@services/rag.service");
    await import("@hooks/useFetch");
    const { default: AppProvider } = await import("@providers/AppProvider");

    expect(
      renderToString(
        <AppProvider>
          <p>Neutral shell</p>
        </AppProvider>,
      ),
    ).toContain("Neutral shell");
    expect(fetcher).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
    vi.unstubAllEnvs();
  });
});
