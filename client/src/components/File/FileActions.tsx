"use client";

import { useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import useUpdateFile from "@hooks/files/useUpdateFile";
import useRemoveFile from "@hooks/files/useRemoveFile";
import useFileAvailability from "@hooks/files/useFileAvailability";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogTrigger,
  DialogDescription,
} from "@components/ui/dialog";

import type { FileDto } from "@validators/file.validator";

import ReplaceDialog from "./ReplaceDialog";

interface FileActionsProps {
  file: FileDto;
  onDeleted?: () => void;
}

function EditDialog({ file }: FileActionsProps) {
  const [isOpen, setOpen] = useState(false);

  const close = () => setOpen(false);

  const { register, submitUpdate, errors, error, isPending } = useUpdateFile(
    file,
    close,
  );

  const changeOpen = (open: boolean) => {
    if (!isPending) {
      setOpen(open);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          className="icon-button"
          aria-label={"Edit " + file.name}
          disabled={file.status !== "ready"}
        >
          <Pencil aria-hidden="true" className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Edit metadata</DialogTitle>

        <DialogDescription>
          Changes update the name and description only. Document content stays
          the same.
        </DialogDescription>

        <form onSubmit={submitUpdate} className="space-y-5" noValidate>
          <fieldset disabled={isPending} className="space-y-5">
            <div>
              <label htmlFor="edit-name">Name</label>

              <input
                id="edit-name"
                maxLength={255}
                {...register("name")}
                aria-invalid={!!errors.name}
                aria-describedby="edit-name-error"
              />

              <p
                id="edit-name-error"
                role={errors.name ? "alert" : undefined}
                className="field-error"
              >
                {errors.name?.message}
              </p>
            </div>

            <div>
              <label htmlFor="edit-description">Description</label>

              <textarea
                id="edit-description"
                rows={3}
                maxLength={1000}
                {...register("description")}
                aria-invalid={!!errors.description}
                aria-describedby="edit-description-error"
              />

              <p
                id="edit-description-error"
                role={errors.description ? "alert" : undefined}
                className="field-error"
              >
                {errors.description?.message}
              </p>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="field-error">
              {error.message}
            </p>
          )}

          <button className="button w-full" disabled={isPending}>
            {isPending ? "Saving…" : "Save changes"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ file, onDeleted }: FileActionsProps) {
  const hasDeleted = useRef(false);

  const [isOpen, setOpen] = useState(false);

  const { remove, error, isPending } = useRemoveFile(
    file.id,
    file.projectId,
    () => finishDelete(),
  );

  const finishDelete = () => {
    hasDeleted.current = true;
    setOpen(false);
    onDeleted?.();
  };

  const restoreFocus = (event: Event) => {
    if (hasDeleted.current) {
      event.preventDefault();
    }
  };

  const changeOpen = (open: boolean) => {
    if (!isPending) {
      setOpen(open);
    }
  };

  const confirmDelete = () => {
    void remove().catch(() => {});
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          className="icon-button"
          aria-label={"Delete " + file.name}
          disabled={file.status === "processing"}
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent onCloseAutoFocus={restoreFocus}>
        <DialogTitle>
          {file.status === "deleting"
            ? "Retry document cleanup"
            : "Delete document"}
        </DialogTitle>

        <DialogDescription>
          Deletion removes metadata and all indexed revisions.
        </DialogDescription>

        <div className="space-y-5">
          <p className="wrap-break-word text-sm">
            Permanently delete <strong>{file.name}</strong> and all indexed
            content? This cannot be undone.
          </p>

          {error && (
            <p role="alert" className="field-error">
              {error.message} The document may remain unavailable until cleanup
              is retried.
            </p>
          )}

          {isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Removing indexed content…
            </p>
          )}

          <button
            className="button-danger w-full"
            disabled={isPending}
            onClick={confirmDelete}
          >
            {isPending ? "Deleting…" : "Delete permanently"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function FileActions({ file, onDeleted }: FileActionsProps) {
  const { pending } = useFileAvailability(file.id);

  return (
    <fieldset
      disabled={pending}
      className="flex shrink-0 gap-1"
      aria-label={"Actions for " + file.name}
    >
      <ReplaceDialog file={file} />

      <EditDialog file={file} />

      <DeleteDialog file={file} onDeleted={onDeleted} />
    </fieldset>
  );
}
