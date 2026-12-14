"use client";

import { useState } from "react";
import { useForm, useController } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DocumentSelection from "./DocumentSelection";
import { RefreshCw } from "lucide-react";

import useReplaceFile from "@hooks/files/useReplaceFile";
import useFileAvailability from "@hooks/files/useFileAvailability";

import {
  Dialog,
  DialogHeading,
  DialogFooter,
  DialogContent,
  DialogTrigger,
} from "@components/ui/dialog";

import { replacementFormSchema } from "@validators/file.validator";

import type { FileDto } from "@validators/file.validator";

interface ReplaceDialogProps {
  file: FileDto;
  labeled?: boolean;
}

export default function ReplaceDialog({
  file,
  labeled = false,
}: ReplaceDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(replacementFormSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
    defaultValues: { confirmed: false },
  });
  const { field: selection } = useController({
    control: form.control,
    name: "file",
  });
  const selected =
    typeof File !== "undefined" && selection.value instanceof File
      ? selection.value
      : undefined;
  const selectFile = (file: File | undefined, error?: string) => {
    if (error) {
      form.setValue("file", undefined, { shouldDirty: true });
      form.setError("file", { type: "selection", message: error });
    } else selection.onChange(file);
  };

  const { pending, unavailable } = useFileAvailability(file.id);

  const mutation = useReplaceFile(file, () => setOpen(false));

  const eligible = file.status === "ready" || file.status === "failed";

  const submit = form.handleSubmit(async (input) => {
    await mutation.mutateAsync(input.file).catch(() => {});
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending && !mutation.isPending) {
          setOpen(next);

          if (next) {
            form.reset({ file: undefined, confirmed: false });
            mutation.reset();
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          className={labeled ? "button-secondary" : "icon-button"}
          aria-label={"Replace " + file.name}
          disabled={!eligible || unavailable}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          {labeled && "Replace"}
        </button>
      </DialogTrigger>

      <DialogContent
        theme="replace"
        size="document"
        busy={pending || mutation.isPending}
      >
        <DialogHeading
          icon={RefreshCw}
          description="Old content is permanently removed before the new document is processed. A failed replacement may leave this document unavailable. Name, description and project membership stay the same."
        >
          Replace document content
        </DialogHeading>
        <form onSubmit={submit} className="dialog-form" noValidate>
          <p className="dialog-warning">
            Replace the content of <strong>{file.name}</strong>. The existing
            content cannot be recovered.
          </p>
          <fieldset
            disabled={pending || mutation.isPending}
            className="dialog-fields"
          >
            <DocumentSelection
              id="replacement-file"
              label="New PDF or TXT"
              selected={selected}
              onSelect={selectFile}
              selectionRef={selection.ref}
              error={form.formState.errors.file?.message}
              disabled={pending || mutation.isPending}
            />
            <div
              className="dialog-confirmation"
              data-invalid={!!form.formState.errors.confirmed || undefined}
            >
              <div>
                <input
                  id="replacement-confirm"
                  type="checkbox"
                  {...form.register("confirmed")}
                  aria-invalid={!!form.formState.errors.confirmed}
                  aria-describedby="replacement-confirm-error"
                />
                <label htmlFor="replacement-confirm">
                  I understand that the old content cannot be recovered.
                </label>
              </div>
              <p id="replacement-confirm-error" className="dialog-field-error">
                {form.formState.errors.confirmed?.message}
              </p>
            </div>
          </fieldset>
          {mutation.error && (
            <p role="alert" className="dialog-operation-error">
              {mutation.error.message} Refresh metadata to inspect the current
              state before manually trying again. Old content may be gone.
            </p>
          )}
          {(pending || mutation.isPending) && (
            <p role="status" className="dialog-pending">
              Replacing content… Navigation does not undo a received request.
            </p>
          )}
          <DialogFooter>
            <button
              type="button"
              className="dialog-cancel"
              disabled={pending || mutation.isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              className="dialog-primary"
              disabled={
                pending || mutation.isPending || !eligible || unavailable
              }
            >
              <RefreshCw aria-hidden="true" />
              {pending || mutation.isPending
                ? "Replacing document…"
                : "Replace permanently"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
