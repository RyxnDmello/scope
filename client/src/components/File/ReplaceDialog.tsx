"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import useReplaceFile from "@hooks/files/useReplaceFile";
import useFileAvailability from "@hooks/files/useFileAvailability";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogTrigger,
  DialogDescription,
} from "@components/ui/dialog";

import { replaceSchema } from "@services/file/replace";

import type { FileDto } from "@validators/file.validator";

interface ReplaceDialogProps {
  file: FileDto;
}

export default function ReplaceDialog({ file }: ReplaceDialogProps) {
  const [open, setOpen] = useState(false);

  const [selected, setSelected] = useState<File>();

  const [validation, setValidation] = useState("");

  const [confirmed, setConfirmed] = useState(false);

  const { pending, unavailable } = useFileAvailability(file.id);

  const mutation = useReplaceFile(file, () => setOpen(false));

  const eligible = file.status === "ready" || file.status === "failed";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const parsed = replaceSchema.safeParse({ file: selected });

    if (!parsed.success || !confirmed) {
      setValidation("Choose one PDF or TXT and confirm permanent removal.");

      return;
    }

    setValidation("");

    void mutation.mutateAsync(parsed.data.file).catch(() => {});
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending && !mutation.isPending) {
          setOpen(next);

          if (next) {
            setSelected(undefined);
            setConfirmed(false);
            setValidation("");
            mutation.reset();
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          className="icon-button"
          aria-label={"Replace " + file.name}
          disabled={!eligible || unavailable}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Replace document content</DialogTitle>

        <DialogDescription>
          Old content is permanently removed before the new document is
          processed. A failed replacement may leave this document unavailable.
          Name, description and project membership stay the same.
        </DialogDescription>

        <form onSubmit={submit} className="space-y-5">
          <fieldset disabled={pending || mutation.isPending}>
            <label htmlFor="replacement-file">New PDF or TXT</label>

            <input
              id="replacement-file"
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              onChange={(event) => setSelected(event.target.files?.[0])}
            />

            <p className="mt-2 text-xs text-muted-foreground">
              One PDF or UTF-8 TXT, up to 20 MiB. Originals are not retained.
              Content is processed externally.
            </p>

            <label className="mt-5 flex items-start gap-3">
              <input
                className="w-auto"
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
              />
              I understand that the old content cannot be recovered.
            </label>
          </fieldset>

          {validation && (
            <p role="alert" className="field-error">
              {validation}
            </p>
          )}

          {mutation.error && (
            <p role="alert" className="field-error">
              {mutation.error.message} Refresh metadata to inspect the current
              state before manually trying again. Old content may be gone.
            </p>
          )}

          {(pending || mutation.isPending) && (
            <p role="status">
              Replacing content… Navigation does not undo a received request.
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              className="button-secondary"
              disabled={pending || mutation.isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>

            <button
              className="button-danger"
              disabled={
                pending || mutation.isPending || !eligible || unavailable
              }
            >
              Replace permanently
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
