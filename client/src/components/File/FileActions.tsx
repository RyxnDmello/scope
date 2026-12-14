"use client";

import { useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import useUpdateFile from "@hooks/files/useUpdateFile";
import useRemoveFile from "@hooks/files/useRemoveFile";
import useFileAvailability from "@hooks/files/useFileAvailability";

import {
  Dialog,
  DialogHeading,
  DialogField,
  DialogFooter,
  DialogContent,
  DialogTrigger,
} from "@components/ui/dialog";

import type { FileDto } from "@validators/file.validator";

import ReplaceDialog from "./ReplaceDialog";

interface FileActionsProps {
  file: FileDto;
  onDeleted?: () => void;
  labeled?: boolean;
}

function EditDialog({ file, labeled }: FileActionsProps) {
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
          className={labeled ? "button-secondary" : "icon-button"}
          aria-label={"Edit " + file.name}
          disabled={file.status !== "ready"}
        >
          <Pencil aria-hidden="true" className="size-4" />
          {labeled && "Edit"}
        </button>
      </DialogTrigger>

      <DialogContent theme="edit" busy={isPending}>
        <DialogHeading
          icon={Pencil}
          description="Changes update the name and description only. Document content stays the same."
        >
          Edit metadata
        </DialogHeading>
        <form onSubmit={submitUpdate} className="dialog-form" noValidate>
          <fieldset disabled={isPending} className="dialog-fields">
            <DialogField
              id="edit-name"
              label="Name"
              error={errors.name?.message}
            >
              <input
                id="edit-name"
                placeholder="e.g., Employee handbook"
                aria-required="true"
                {...register("name")}
                aria-invalid={!!errors.name}
                aria-describedby="edit-name-error"
              />
            </DialogField>
            <DialogField
              id="edit-description"
              label="Description (optional)"
              error={errors.description?.message}
            >
              <textarea
                id="edit-description"
                rows={3}
                placeholder="Describe this document"
                {...register("description")}
                aria-invalid={!!errors.description}
                aria-describedby="edit-description-error"
              />
            </DialogField>
          </fieldset>
          {error && (
            <p role="alert" className="dialog-operation-error">
              {error.message}
            </p>
          )}
          <DialogFooter>
            <button
              type="button"
              className="dialog-cancel"
              disabled={isPending}
              onClick={() => changeOpen(false)}
            >
              Cancel
            </button>
            <button className="dialog-primary" disabled={isPending}>
              <Pencil aria-hidden="true" />
              {isPending ? "Saving changes…" : "Save changes"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ file, onDeleted, labeled }: FileActionsProps) {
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
          className={labeled ? "button-secondary" : "icon-button"}
          aria-label={"Delete " + file.name}
          disabled={file.status === "processing"}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {labeled && "Delete"}
        </button>
      </DialogTrigger>

      <DialogContent
        theme="delete"
        size="confirmation"
        busy={isPending}
        onCloseAutoFocus={restoreFocus}
      >
        <DialogHeading
          icon={Trash2}
          description="Deletion removes metadata and all indexed revisions."
        >
          {file.status === "deleting"
            ? "Retry document cleanup"
            : "Delete document"}
        </DialogHeading>
        <div className="dialog-form">
          <p className="dialog-warning">
            Permanently delete <strong>{file.name}</strong> and all indexed
            content? This cannot be undone.
          </p>
          {error && (
            <p role="alert" className="dialog-operation-error">
              {error.message} The document may remain unavailable until cleanup
              is retried.
            </p>
          )}
          {isPending && (
            <p role="status" className="dialog-pending">
              Removing indexed content…
            </p>
          )}
          <DialogFooter>
            <button
              type="button"
              className="dialog-cancel"
              disabled={isPending}
              onClick={() => changeOpen(false)}
            >
              Cancel
            </button>
            <button
              className="dialog-primary"
              disabled={isPending}
              onClick={confirmDelete}
            >
              <Trash2 aria-hidden="true" />
              {isPending ? "Deleting document…" : "Delete permanently"}
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function FileActions({
  file,
  onDeleted,
  labeled = false,
}: FileActionsProps) {
  const { pending } = useFileAvailability(file.id);

  return (
    <fieldset
      disabled={pending}
      className="flex shrink-0 gap-1"
      aria-label={"Actions for " + file.name}
    >
      <EditDialog file={file} labeled={labeled} />
      <ReplaceDialog file={file} labeled={labeled} />
      <DeleteDialog file={file} onDeleted={onDeleted} labeled={labeled} />
    </fieldset>
  );
}
