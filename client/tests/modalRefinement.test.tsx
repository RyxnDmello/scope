import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UploadDialog from "@components/File/UploadDialog";
import FileActions from "@components/File/FileActions";
import ReplaceDialog from "@components/File/ReplaceDialog";
import { ProjectForm, DeleteProject } from "@components/Project/ProjectActions";
import {
  uploadSchema,
  replacementFormSchema,
  fileNameSchema,
} from "@validators/file.validator";
import { createProjectSchema } from "@validators/project.validator";
import { deferred, failure, file, setupClient } from "./fixtures";
import { project } from "./projectFixtures";
import { createWrapper } from "./wrapper";

const variants = [
  {
    kind: "upload",
    trigger: "Upload",
    submit: "Upload document",
    pending: "Uploading document…",
    view: <UploadDialog />,
  },
  {
    kind: "create-project",
    trigger: "New project",
    submit: "Create project",
    pending: "Creating project…",
    view: <ProjectForm />,
  },
  {
    kind: "edit-project",
    trigger: "Edit " + project.name,
    submit: "Save project",
    pending: "Saving changes…",
    view: <ProjectForm project={project} />,
  },
  {
    kind: "edit-document",
    trigger: "Edit " + file.name,
    submit: "Save changes",
    pending: "Saving changes…",
    view: <FileActions file={file} />,
  },
  {
    kind: "replace",
    trigger: "Replace " + file.name,
    submit: "Replace permanently",
    pending: "Replacing document…",
    view: <ReplaceDialog file={file} />,
  },
  {
    kind: "delete-document",
    trigger: "Delete " + file.name,
    submit: "Delete permanently",
    pending: "Deleting document…",
    view: <FileActions file={file} />,
  },
  {
    kind: "delete-project",
    trigger: "Delete project " + project.name,
    submit: "Delete project",
    pending: "Deleting project…",
    view: <DeleteProject project={project} total={0} />,
  },
] as const;

async function capture(name: string) {
  if (process.env.SCOPE_MODAL_EVIDENCE !== "1") return;
  const directory = resolve(
    process.cwd(),
    "../.stage01/modal-refinement/markup",
  );
  await mkdir(directory, { recursive: true });
  const clone = document.body.cloneNode(true) as HTMLElement;
  document.querySelectorAll("input").forEach((input, index) => {
    if (input.type !== "file")
      clone.querySelectorAll("input")[index].setAttribute("value", input.value);
    if (input.checked)
      clone.querySelectorAll("input")[index].setAttribute("checked", "");
  });
  document.querySelectorAll("textarea").forEach((input, index) => {
    clone.querySelectorAll("textarea")[index].textContent = input.value;
  });
  await writeFile(resolve(directory, name + ".html"), clone.innerHTML);
}
const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const pick = (label: string, files: File[]) =>
  fireEvent.change(screen.getByLabelText(label), { target: { files } });
const documentFile = () =>
  new File(["synthetic selected document"], "Policy notes.txt", {
    type: "text/plain",
  });

describe("cohesive modal presentation and validation", () => {
  it.each(variants)(
    "$kind retains cancellation, validation, pending guards and safe operation errors",
    async (variant) => {
      const pending = deferred<Response>();
      const { client, fetcher } = setupClient(() => pending.promise);
      render(
        <>
          <button>Outside action</button>
          {variant.view}
        </>,
        { wrapper: createWrapper(client) },
      );
      const trigger = screen.getByRole("button", {
        name: variant.trigger,
      });
      trigger.focus();
      fireEvent.click(trigger);
      const dialog = screen.getByRole("dialog");
      expect(dialog.getAttribute("aria-labelledby")).toBeTruthy();
      expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
      expect(dialog.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
      expect(screen.queryByRole("alert")).toBeNull();
      await waitFor(() =>
        expect(dialog.contains(document.activeElement)).toBe(true),
      );
      screen
        .getByRole("button", { name: "Outside action", hidden: true })
        .focus();
      expect(dialog.contains(document.activeElement)).toBe(true);
      await capture(variant.kind + "-initial");
      fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(trigger));
      expect(fetcher).not.toHaveBeenCalled();
      fireEvent.click(trigger);
      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(trigger));
      fireEvent.click(trigger);

      if (variant.kind === "upload" || variant.kind === "replace") {
        const label = variant.kind === "upload" ? "Document" : "New PDF or TXT";
        pick(label, [new File(["x"], "photo.png", { type: "image/png" })]);
        await screen.findByText("Select a PDF or UTF-8 TXT file.");
        if (variant.kind === "replace")
          expect(
            screen.getByRole("checkbox").getAttribute("aria-invalid"),
          ).toBe("false");
        await capture(variant.kind + "-invalid");
        fireEvent.click(screen.getByRole("button", { name: variant.submit }));
        if (variant.kind === "replace")
          await screen.findByText(
            "Confirm that you understand the existing content will be permanently removed.",
          );
        expect(fetcher).not.toHaveBeenCalled();
        pick(label, [documentFile()]);
        await waitFor(() =>
          expect(
            screen.getByLabelText(label).getAttribute("aria-invalid"),
          ).toBe("false"),
        );
        await capture(variant.kind + "-selected");
        if (variant.kind === "replace")
          fireEvent.click(screen.getByRole("checkbox"));
        else change("Name (optional)", " Policy notes ");
      } else if (!variant.kind.startsWith("delete")) {
        const label =
          variant.kind === "edit-document" ? "Name" : "Project name";
        change(label, " ");
        await screen.findByText(
          variant.kind === "edit-document"
            ? "Enter a name for your document."
            : "Enter a name for your project.",
        );
        expect(
          screen
            .getByLabelText("Description (optional)")
            .getAttribute("aria-invalid"),
        ).toBe("false");
        await capture(variant.kind + "-partial");
        change(label, "x".repeat(256));
        await screen.findByText(
          variant.kind === "edit-document"
            ? "Document names cannot exceed 255 characters."
            : "Project names cannot exceed 255 characters.",
        );
        change("Description (optional)", "x".repeat(1001));
        await screen.findByText(
          "Your description cannot exceed 1,000 characters.",
        );
        await capture(variant.kind + "-invalid");
        fireEvent.click(screen.getByRole("button", { name: variant.submit }));
        expect(fetcher).not.toHaveBeenCalled();
        change(label, " Updated policy ");
        change("Description (optional)", "Updated policy description");
      }
      await waitFor(() =>
        expect(
          document.querySelectorAll('.dialog-content [aria-invalid="true"]'),
        ).toHaveLength(0),
      );
      expect(fetcher).not.toHaveBeenCalled();
      await capture(variant.kind + "-valid");
      fireEvent.click(screen.getByRole("button", { name: variant.submit }));
      await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
      const pendingButton = screen.getByRole("button", {
        name: variant.pending,
      });
      expect((pendingButton as HTMLButtonElement).disabled).toBe(true);
      expect(
        (screen.getByRole("button", { name: "Close" }) as HTMLButtonElement)
          .disabled,
      ).toBe(true);
      expect(
        (screen.getByRole("button", { name: "Cancel" }) as HTMLButtonElement)
          .disabled,
      ).toBe(true);
      fireEvent.click(pendingButton);
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.getByRole("dialog")).toBeTruthy();
      expect(fetcher).toHaveBeenCalledTimes(1);
      await capture(variant.kind + "-pending");
      await act(async () => {
        pending.resolve(failure("SERVICE_UNAVAILABLE", 503));
      });
      expect((await screen.findByRole("alert")).textContent).toContain(
        "Safe failure",
      );
      await capture(variant.kind + "-failure");
      expect(fetcher).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      client.queryClient.clear();
    },
  );

  it.each(["upload", "replace"] as const)(
    "%s picker and drops validate identically, reject multiple files, remove and reselect without requests",
    async (kind) => {
      const { client, fetcher } = setupClient();
      render(
        kind === "upload" ? <UploadDialog /> : <ReplaceDialog file={file} />,
        { wrapper: createWrapper(client) },
      );
      fireEvent.click(
        screen.getByRole("button", {
          name: kind === "upload" ? "Upload" : "Replace " + file.name,
        }),
      );
      const label = kind === "upload" ? "Document" : "New PDF or TXT";
      const dropzone = document.querySelector(".file-dropzone")!;
      fireEvent.drop(dropzone, {
        dataTransfer: { files: [documentFile(), documentFile()] },
      });
      await screen.findByText("Select only one document at a time.");
      expect(
        screen.queryByRole("button", { name: "Remove selected file" }),
      ).toBeNull();
      const oversized = new File(["x"], "large.pdf", {
        type: "application/pdf",
      });
      Object.defineProperty(oversized, "size", { value: 20 * 1024 * 1024 + 1 });
      pick(label, [oversized]);
      await screen.findByText(
        "Your document exceeds the 20 MiB limit. Select a smaller file.",
      );
      fireEvent.drop(dropzone, {
        dataTransfer: { files: [new File([], "empty.txt")] },
      });
      await screen.findByText(
        "This document is empty. Select a document containing text.",
      );
      fireEvent.drop(dropzone, { dataTransfer: { files: [documentFile()] } });
      await screen.findByText("Policy notes.txt");
      await waitFor(() =>
        expect(screen.getByLabelText(label).getAttribute("aria-invalid")).toBe(
          "false",
        ),
      );
      pick(label, []); // Native picker cancellation keeps the previous file.
      expect(screen.getByText("Policy notes.txt")).toBeTruthy();
      fireEvent.click(
        screen.getByRole("button", { name: "Remove selected file" }),
      );
      await screen.findByText(
        kind === "upload"
          ? "Select a PDF or TXT document to continue."
          : "Select a new document to replace the existing content.",
      );
      expect(screen.queryByText("Policy notes.txt")).toBeNull();
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Choose file" }),
      );
      pick(label, [documentFile()]);
      await waitFor(() =>
        expect(screen.getByLabelText(label).getAttribute("aria-invalid")).toBe(
          "false",
        ),
      );
      fireEvent.click(
        screen.getByRole("button", {
          name: kind === "upload" ? "Upload document" : "Replace permanently",
        }),
      );
      if (kind === "replace") {
        await screen.findByText(
          "Confirm that you understand the existing content will be permanently removed.",
        );
        expect(fetcher).not.toHaveBeenCalled();
      } else await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
      client.queryClient.clear();
    },
  );

  it("keeps Unicode name/description and exact file policy boundaries unchanged", () => {
    expect(fileNameSchema.safeParse("😀".repeat(255)).success).toBe(true);
    expect(fileNameSchema.safeParse("😀".repeat(256)).success).toBe(false);
    expect(
      createProjectSchema.safeParse({
        name: " Project ",
        description: "😀".repeat(1000),
      }).success,
    ).toBe(true);
    expect(
      createProjectSchema.safeParse({
        name: "Project",
        description: "😀".repeat(1001),
      }).success,
    ).toBe(false);
    const input = {
      file: documentFile(),
      name: "  Notes  ",
      description: " exact whitespace ",
    };
    expect(uploadSchema.parse(input)).toEqual({ ...input, name: "Notes" });
    expect(
      replacementFormSchema.safeParse({
        file: documentFile(),
        confirmed: false,
      }).success,
    ).toBe(false);
    expect(
      replacementFormSchema.safeParse({ file: documentFile(), confirmed: true })
        .success,
    ).toBe(true);
    // Existing client acceptance checks only extension/MIME/bytes, not signatures/pages/UTF-8.
    expect(
      uploadSchema.safeParse({
        file: new File(["not a PDF signature"], "sample.PDF", { type: "" }),
      }).success,
    ).toBe(true);
  });
});
