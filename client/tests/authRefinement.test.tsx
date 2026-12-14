import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LoginForm from "@components/Auth/LoginForm";
import RegisterForm from "@components/Auth/RegisterForm";
import SiteHeader from "@components/Layout/SiteHeader";
import { loginSchema, registerSchema } from "@validators/auth.validator";
import { auth, deferred, failure, json, setupClient } from "./fixtures";
import { createWrapper } from "./wrapper";

vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
}));

const emailError = "Enter a valid email address, such as name@example.com.";
const passwordMaximum = "Your password cannot exceed 128 characters.";
const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;
const change = (name: string, value: string) =>
  fireEvent.change(field(name), { target: { value } });

async function capture(name: string) {
  if (process.env.SCOPE_AUTH_EVIDENCE !== "1") return;
  const directory = resolve(
    process.cwd(),
    "../.stage01/auth-refinement/markup",
  );
  await mkdir(directory, { recursive: true });
  const clone = document.body.cloneNode(true) as HTMLBodyElement;
  document.querySelectorAll("input").forEach((input, index) => {
    clone.querySelectorAll("input")[index].setAttribute("value", input.value);
  });
  await writeFile(resolve(directory, name + ".html"), clone.innerHTML);
}

function renderForm(kind: "login" | "register", handler?: typeof fetch) {
  const context = setupClient(handler);
  context.client.store.getState().retire();
  const view = render(
    <>
      <SiteHeader />
      <main id="main-content" className="workspace">
        {kind === "login" ? <LoginForm /> : <RegisterForm />}
      </main>
    </>,
    { wrapper: createWrapper(context.client) },
  );
  return { ...context, view };
}

describe.each(["login", "register"] as const)("%s live form", (kind) => {
  it("keeps untouched fields quiet and updates/clears each field while typing without requests", async () => {
    const { client, fetcher } = renderForm(kind);
    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
    expect(screen.queryByRole("alert")).toBeNull();
    await capture(kind + "-default");
    change("Email", "john@");
    await screen.findByText(emailError);
    expect(field("Password").getAttribute("aria-invalid")).toBe("false");
    if (kind === "register")
      expect(field("Name").getAttribute("aria-invalid")).toBe("false");
    expect(field("Email").getAttribute("aria-describedby")).toBe("email-error");
    expect(screen.getByText(emailError).getAttribute("role")).toBeNull();
    change("Email", "");
    await screen.findByText("Enter your email address.");
    expect(screen.queryByText(emailError)).toBeNull();
    change("Email", "x".repeat(243) + "@example.com");
    await screen.findByText("Your email address cannot exceed 254 characters.");
    change("Email", " TEST@EXAMPLE.COM ");
    await waitFor(() =>
      expect(field("Email").getAttribute("aria-invalid")).toBe("false"),
    );
    if (kind === "register") {
      change("Name", " ");
      await screen.findByText("Enter your name.");
      change("Name", "😀".repeat(101));
      await screen.findByText("Your name cannot exceed 100 characters.");
      change("Name", " Test User ");
      await waitFor(() =>
        expect(field("Name").getAttribute("aria-invalid")).toBe("false"),
      );
      change("Password", "short");
      await screen.findByText(
        "Your password must contain at least 15 characters.",
      );
    }
    change("Password", "x".repeat(129));
    await screen.findByText(passwordMaximum);
    expect(document.querySelectorAll("#password-error")).toHaveLength(1);
    change("Email", "john@");
    await screen.findByText(emailError);
    await capture(kind + "-typing-errors");
    change("Password", "");
    await screen.findByText("Enter your password.");
    change("Password", kind === "login" ? " " : " ".repeat(15));
    await waitFor(() =>
      expect(field("Password").getAttribute("aria-invalid")).toBe("false"),
    );
    change("Email", "test@example.com");
    await waitFor(() =>
      expect(field("Email").getAttribute("aria-invalid")).toBe("false"),
    );
    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
    expect(fetcher).not.toHaveBeenCalled();
    client.queryClient.clear();
  });

  it("validates every required field on submission, focuses the first error and blocks API dispatch", async () => {
    const { client, fetcher } = renderForm(kind);
    fireEvent.click(
      screen.getByRole("button", {
        name: kind === "login" ? "Log in" : "Create account",
      }),
    );
    await screen.findByText("Enter your email address.");
    expect(screen.getByText("Enter your password.")).toBeTruthy();
    if (kind === "register")
      expect(screen.getByText("Enter your name.")).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        field(kind === "login" ? "Email" : "Name"),
      ),
    );
    for (const input of document.querySelectorAll(
      'input[aria-invalid="true"]',
    )) {
      const id = input.getAttribute("aria-describedby")!;
      expect(document.getElementById(id)?.textContent).toMatch(/^Enter your /);
    }
    expect(fetcher).not.toHaveBeenCalled();
    await capture(kind + "-required-errors");
    client.queryClient.clear();
  });

  it("toggles password visibility without submitting, remounting or changing its exact value", async () => {
    const { client, fetcher } = renderForm(kind);
    const input = field("Password");
    change("Password", " synthetic secret ");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(field("Password")).toBe(input);
    expect(input.type).toBe("text");
    expect(input.value).toBe(" synthetic secret ");
    expect(
      screen
        .getByRole("button", { name: "Hide password" })
        .getAttribute("type"),
    ).toBe("button");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input.type).toBe("password");
    expect(input.value).toBe(" synthetic secret ");
    await waitFor(() =>
      expect(input.getAttribute("aria-invalid")).toBe("false"),
    );
    expect(fetcher).not.toHaveBeenCalled();
    client.queryClient.clear();
  });

  it("retains successful credential submission, normalization and the pending form", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = renderForm(kind, () => pending.promise);
    if (kind === "register") change("Name", "  李 😀  ");
    change("Email", " TEST@EXAMPLE.COM ");
    const password = " synthetic exact password ";
    change("Password", password);
    fireEvent.click(
      screen.getByRole("button", {
        name: kind === "login" ? "Log in" : "Create account",
      }),
    );
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    const button = screen.getByRole("button", {
      name: kind === "login" ? "Logging in…" : "Creating account…",
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(field("Password").value).toBe(password);
    expect(new URL(String(fetcher.mock.calls[0][0])).pathname).toBe(
      "/api/auth/" + kind,
    );
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      ...(kind === "register" ? { name: "李 😀" } : {}),
      email: "test@example.com",
      password,
    });
    await act(async () => {
      pending.resolve(json(auth, kind === "login" ? 200 : 201));
    });
    await waitFor(() =>
      expect(client.store.getState().status).toBe("authenticated"),
    );
    client.queryClient.clear();
  });
});

it("keeps server authentication failures separate from local field feedback", async () => {
  const { client, fetcher } = renderForm("login", async () =>
    failure("INVALID_CREDENTIALS"),
  );
  change("Email", "test@example.com");
  change("Password", "synthetic password");
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Safe failure");
  expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
  expect(fetcher).toHaveBeenCalledTimes(1);
  await capture("login-server-error");
  client.queryClient.clear();
});

it("preserves Unicode policy boundaries, whitespace and normalization exactly", () => {
  const input = {
    name: "  李 😀  ",
    email: " TEST@EXAMPLE.COM ",
    password: " ".repeat(15),
  };
  expect(registerSchema.parse(input)).toEqual({
    ...input,
    name: "李 😀",
    email: "test@example.com",
  });
  expect(
    registerSchema.safeParse({
      ...input,
      name: "😀".repeat(100),
      password: "😀".repeat(128),
    }).success,
  ).toBe(true);
  expect(
    registerSchema.safeParse({ ...input, name: "😀".repeat(101) }).success,
  ).toBe(false);
  expect(
    registerSchema.safeParse({ ...input, password: "x".repeat(14) }).success,
  ).toBe(false);
  const tooLong = registerSchema.safeParse({
    ...input,
    password: "😀".repeat(129),
  });
  expect(tooLong.success).toBe(false);
  if (!tooLong.success) {
    expect(tooLong.error.issues).toHaveLength(1);
    expect(tooLong.error.issues[0].message).toBe(passwordMaximum);
  }
  expect(
    loginSchema.parse({ email: " TEST@EXAMPLE.COM ", password: " " }),
  ).toEqual({ email: "test@example.com", password: " " });
  expect(
    loginSchema.safeParse({ email: "test@example.com", password: "" }).success,
  ).toBe(false);
});
