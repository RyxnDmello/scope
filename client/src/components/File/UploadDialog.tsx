"use client";

import { useState } from "react";
import { Upload, FileUp, Plus } from "lucide-react";

import useUpload from "@hooks/files/useUpload";
import DocumentSelection from "./DocumentSelection";
import { cn } from "@/lib/utils";

import {
  Dialog,
  DialogHeading,
  DialogField,
  DialogFooter,
  DialogContent,
  DialogTrigger,
} from "@components/ui/dialog";

interface UploadDialogProps {
  projectId?: string;
  disabled?: boolean;
  triggerVariant?: "button" | "tile" | "icon";
}

export default function UploadDialog({
  projectId,
  disabled = false,
  triggerVariant = "button",
}: UploadDialogProps) {
  const close = () => setOpen(false);

  const [isOpen, setOpen] = useState(false);

  const {
    register,
    submitUpload,
    selectFile,
    selectedFile,
    selectionRef,
    errors,
    error,
    isPending,
  } = useUpload(close, projectId);

  const changeOpen = (open: boolean) => {
    if (!isPending) {
      setOpen(open);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          className={cn(
            triggerVariant === "icon" ? "icon-button" : "button",
            triggerVariant === "tile" && "action-tile",
          )}
          disabled={disabled}
          aria-label={triggerVariant === "icon" ? "Upload" : undefined}
          title={triggerVariant === "icon" ? "Upload document" : undefined}
        >
          {triggerVariant === "tile" ? (
            <span className="action-icon">
              <FileUp aria-hidden="true" />
            </span>
          ) : (
            <Upload aria-hidden="true" className="size-4" />
          )}
          {triggerVariant !== "icon" && (
            <span>
              <span className="block">
                {triggerVariant === "tile" ? "Upload File" : "Upload"}
              </span>
              {triggerVariant === "tile" && (
                <span className="action-description">
                  Add a document to your workspace.
                </span>
              )}
            </span>
          )}
          {triggerVariant === "tile" && (
            <Plus aria-hidden="true" className="tile-plus" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent theme="upload" size="document" busy={isPending}>
        <DialogHeading
          icon={FileUp}
          description={
            projectId
              ? "Add a document directly to this project. Membership cannot be changed."
              : "Add a private document to your workspace."
          }
        >
          Upload a document
        </DialogHeading>
        <form onSubmit={submitUpload} className="dialog-form" noValidate>
          <fieldset disabled={isPending} className="dialog-fields">
            <DocumentSelection
              id="upload-file"
              label="Document"
              selected={selectedFile}
              selectionRef={selectionRef}
              onSelect={selectFile}
              error={errors.file?.message}
              disabled={isPending}
            />
            <DialogField
              id="upload-name"
              label="Name (optional)"
              error={errors.name?.message}
            >
              <input
                id="upload-name"
                placeholder="e.g., Product requirements"
                {...register("name", {
                  setValueAs: (value: string) =>
                    value.trim() === "" ? undefined : value,
                })}
                aria-invalid={!!errors.name}
                aria-describedby="upload-name-error"
              />
            </DialogField>
            <DialogField
              id="upload-description"
              label="Description (optional)"
              error={errors.description?.message}
            >
              <textarea
                id="upload-description"
                rows={3}
                placeholder="e.g., Requirements, scope and key considerations"
                {...register("description")}
                aria-invalid={!!errors.description}
                aria-describedby="upload-description-error"
              />
            </DialogField>
          </fieldset>
          {error && (
            <p role="alert" className="dialog-operation-error">
              {error.message} Refresh the workspace to inspect any retained
              failed record before trying again.
            </p>
          )}
          {isPending && (
            <p role="status" className="dialog-pending">
              Uploading and indexing… This can take several minutes. Closing
              this dialog does not undo a received upload.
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
              <Upload aria-hidden="true" />
              {isPending ? "Uploading document…" : "Upload document"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
