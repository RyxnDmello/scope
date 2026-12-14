import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import AuthGate from "@components/Auth/AuthGate";
import LoginForm from "@components/Auth/LoginForm";
import FileWorkspace from "@components/File/FileWorkspace";
import FileActions from "@components/File/FileActions";
import UploadDialog from "@components/File/UploadDialog";
import AskPanel from "@components/Ask/AskPanel";
import AnswerMarkdown from "@components/Ask/AnswerMarkdown";

import { createClient } from "@services/http/client";

import ClientError from "@errors/ClientError";

import { safeDestination } from "@utils/navigation";
import { fileKeys } from "@config/query.config";

import {
  citation,
  deferred,
  failure,
  file,
  json,
  setupClient,
  stream,
  successFrames,
} from "./fixtures";
import { createWrapper } from "./wrapper";

const navigation = vi.hoisted(() => ({
  replace: vi.fn(),
  pathname: "/files/222222222222222222222222",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  usePathname: () => navigation.pathname,
}));

describe("functional application components", () => {
  it("gates all private children through restoration and distinguishes temporary failure", async () => {
    const client = createClient("http://localhost:8080/api", async () =>
      failure("SERVICE_UNAVAILABLE", 503),
    );

    render(
      <AuthGate>
        <p>Private workspace</p>
      </AuthGate>,
      { wrapper: createWrapper(client) },
    );
    expect(screen.queryByText("Private workspace")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Restoring");

    await act(async () => {
      client.store
        .getState()
        .fail(
          0,
          new ClientError("Temporary", "SERVICE_UNAVAILABLE", "network"),
          false,
        );
    });
    expect(
      screen.getByRole("button", { name: "Retry session restoration" }),
    ).toBeTruthy();
    expect(screen.queryByText("Private workspace")).toBeNull();
    client.queryClient.clear();
  });

  it("redirects an unauthenticated deep link only to an allowlisted destination", async () => {
    const client = createClient("http://localhost:8080/api");
    client.store.getState().retire();

    render(
      <AuthGate>
        <p>Private workspace</p>
      </AuthGate>,
      { wrapper: createWrapper(client) },
    );
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith(
        "/login?returnTo=%2Ffiles%2F222222222222222222222222",
      ),
    );
    for (const destination of [
      "https://evil.test",
      "//evil.test",
      "/login",
      "/files/../login",
      "/files/222222222222222222222222?next=//evil.test",
      ["/"],
    ]) {
      expect(safeDestination(destination)).toBe("/");
    }
    client.queryClient.clear();
  });

  it("shows accessible credential validation without a request and safe API errors", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("INVALID_CREDENTIALS"),
    );
    client.store.getState().retire();

    render(<LoginForm />, { wrapper: createWrapper(client) });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await screen.findByText("Enter your email address.");
    expect(screen.getByText("Enter your password.")).toBeTruthy();
    expect(
      screen.getByLabelText("Email").getAttribute("aria-describedby"),
    ).toBe("email-error");
    expect(screen.getByLabelText("Password").getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(fetcher).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "exact password with spaces" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(screen.getByText("Safe failure")).toBeTruthy());
    expect(fetcher).toHaveBeenCalledTimes(1);
    client.queryClient.clear();
  });

  it("keeps credential forms mounted during submission inside the actual route gate", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    client.store.getState().retire();

    render(
      <AuthGate isProtected={false}>
        <LoginForm />
      </AuthGate>,
      { wrapper: createWrapper(client) },
    );
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "exact password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Logging in…" })).toBeTruthy();
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(false);

    await act(async () =>
      pending.resolve(
        json({
          user: {
            id: "111111111111111111111111",
            name: "Test User",
            email: "test@example.com",
          },
          accessToken: "synthetic",
        }),
      ),
    );
    await waitFor(() =>
      expect(client.store.getState().status).toBe("authenticated"),
    );
    client.queryClient.clear();
  });

  it("paginates five files with lifecycle labels and adjusts an empty last page", async () => {
    let total = 6;
    const { client, fetcher } = setupClient(async (input) => {
      const offset = Number(new URL(String(input)).searchParams.get("offset"));
      return json({
        files: offset < total ? [file] : [],
        total,
        limit: 5,
        offset,
      });
    });

    render(<FileWorkspace />, { wrapper: createWrapper(client) });
    await screen.findByRole("link", { name: file.name });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("6–6 of 6");
    expect(String(fetcher.mock.calls.at(-1)?.[0])).toContain(
      "limit=5&offset=5",
    );

    total = 5;
    await act(async () => {
      await client.queryClient.invalidateQueries({
        queryKey: fileKeys.lists(0),
      });
    });
    await screen.findByText("1–1 of 5");
    client.queryClient.clear();
  });

  it.each(["processing", "failed", "deleting"] as const)(
    "disables Ask for %s and never submits implicitly",
    (status) => {
      const { client, fetcher } = setupClient();

      render(<AskPanel file={{ ...file, status }} />, {
        wrapper: createWrapper(client),
      });
      expect(screen.getByText("Ask is unavailable")).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Ask document" })).toBeNull();
      expect(fetcher).not.toHaveBeenCalled();
      client.queryClient.clear();
    },
  );

  it("reports an unchanged metadata submission instead of silently doing nothing", async () => {
    const { client, fetcher } = setupClient();

    render(<FileActions file={file} />, { wrapper: createWrapper(client) });
    fireEvent.click(screen.getByRole("button", { name: "Edit " + file.name }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Change the name or description");
    expect(fetcher).not.toHaveBeenCalled();
    client.queryClient.clear();
  });

  it("keeps the upload dialog open while indexing and sends one exact multipart mutation", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);

    render(<UploadDialog />, { wrapper: createWrapper(client) });
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    fireEvent.change(screen.getByLabelText("Document"), {
      target: {
        files: [
          new File(["synthetic content"], "notes.txt", { type: "text/plain" }),
        ],
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Upload document" }));
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Uploading document…" })
        .hasAttribute("disabled"),
    ).toBe(true);
    const body = fetcher.mock.calls[0][1]?.body;
    expect(body).toBeInstanceOf(FormData);
    if (!(body instanceof FormData)) {
      throw new Error("Expected multipart");
    }
    expect([...body.keys()]).toEqual(["file", "description"]);

    await act(async () =>
      pending.resolve(
        json({ ...file, name: "notes.txt", mimeType: "text/plain" }, 201),
      ),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    client.queryClient.clear();
  });

  it("shows failed provisional output without trusted citations, then retries explicitly", async () => {
    let attempts = 0;
    const { client, fetcher } = setupClient(async () =>
      stream(
        ++attempts === 1
          ? 'event: delta\ndata: {"text":"Unfinished"}\n\n'
          : successFrames(),
      ),
    );

    render(<AskPanel file={file} />, { wrapper: createWrapper(client) });
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "What is supported?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask document" }));
    await screen.findByText("Incomplete answer");
    expect(screen.queryByText("Sources")).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Retry question" }));
    await screen.findByText("Answered");
    expect(screen.getByRole("heading", { name: "Sources (1)" })).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(2);
    client.queryClient.clear();
  });

  it("keeps deletion pending, reports cleanup failure and permits an explicit retry", async () => {
    const pending = deferred<Response>();
    let attempts = 0;
    const { client, fetcher } = setupClient(async () => {
      attempts++;
      return attempts === 1
        ? pending.promise
        : new Response(null, { status: 204 });
    });
    const onDeleted = vi.fn();
    render(<FileActions file={file} onDeleted={onDeleted} />, {
      wrapper: createWrapper(client),
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Delete " + file.name }),
    );
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete permanently" }));
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Deleting document…" })
        .hasAttribute("disabled"),
    ).toBe(true);
    await act(async () => pending.resolve(failure("FILE_CLEANUP_FAILED", 503)));
    await screen.findByText(/may remain unavailable until cleanup is retried/);
    expect(onDeleted).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete permanently" }));
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(fetcher).toHaveBeenCalledTimes(2);
    client.queryClient.clear();
  });

  it("makes generated links inert, blocks HTML and images, and links only valid local markers", () => {
    const { container } = render(
      <AnswerMarkdown
        text={
          "**Supported** [S1] [S8] [external](https://evil.test) [script](javascript:alert(1)) ![image](https://evil.test/image.png) <script>alert(1)</script>"
        }
        citations={[citation]}
        sourcePrefix="test-source"
      />,
    );

    expect(container.querySelector("strong")?.textContent).toBe("Supported");
    expect(container.querySelectorAll("a,img,script,iframe").length).toBe(0);
    expect(
      screen.getByRole("button", { name: "Inspect source S1" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Inspect source S8" }),
    ).toBeNull();
  });
});
