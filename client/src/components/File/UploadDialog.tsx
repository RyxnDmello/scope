"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

import useUpload from "@hooks/files/useUpload";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogTrigger,
  DialogDescription,
} from "@components/ui/dialog";

interface UploadDialogProps {
  projectId?: string;
  disabled?: boolean;
}

export default function UploadDialog({
  projectId,
  disabled = false,
}: UploadDialogProps) {
  const close = () => setOpen(false);

  const [isOpen, setOpen] = useState(false);

  const { register, submitUpload, selectFile, errors, error, isPending } =
    useUpload(close, projectId);

  const changeOpen = (open: boolean) => {
    if (!isPending) {
      setOpen(open);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button className="button" disabled={disabled}>
          <Upload aria-hidden="true" className="size-4" />
          Upload
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Upload a document</DialogTitle>

        <DialogDescription>
          {projectId
            ? "Add a document directly to this project. Membership cannot be changed."
            : "Add a private document to your workspace."}
        </DialogDescription>

        <form onSubmit={submitUpload} className="space-y-5" noValidate>
          <fieldset disabled={isPending} className="space-y-5">
            <div>
              <label htmlFor="upload-file">Document</label>

              <input
                id="upload-file"
                type="file"
                accept=".pdf,.txt,application/pdf,text/plain"
                onChange={(event) => selectFile(event.target.files?.[0])}
                aria-describedby="upload-help upload-file-error"
                aria-invalid={!!errors.file}
              />

              <p
                id="upload-help"
                className="mt-2 text-xs text-muted-foreground"
              >
                One PDF or UTF-8 TXT, up to 20 MiB. PDF: up to 300 pages.
                Documents are processed externally; originals are not retained.
              </p>

              <p
                id="upload-file-error"
                role={errors.file ? "alert" : undefined}
                className="field-error"
              >
                {errors.file?.message}
              </p>
            </div>

            <div>
              <label htmlFor="upload-name">Name (optional)</label>

              <input
                id="upload-name"
                maxLength={255}
                {...register("name", {
                  setValueAs: (value: string) =>
                    value.trim() === "" ? undefined : value,
                })}
                aria-invalid={!!errors.name}
                aria-describedby="upload-name-error"
              />

              <p
                id="upload-name-error"
                role={errors.name ? "alert" : undefined}
                className="field-error"
              >
                {errors.name?.message}
              </p>
            </div>

            <div>
              <label htmlFor="upload-description">Description (optional)</label>

              <textarea
                id="upload-description"
                rows={3}
                maxLength={1000}
                {...register("description")}
                aria-invalid={!!errors.description}
                aria-describedby="upload-description-error"
              />

              <p
                id="upload-description-error"
                role={errors.description ? "alert" : undefined}
                className="field-error"
              >
                {errors.description?.message}
              </p>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="field-error">
              {error.message} Refresh the workspace to inspect any retained
              failed record before trying again.
            </p>
          )}

          {isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Uploading and indexing… This can take several minutes. Closing
              this dialog does not undo a received upload.
            </p>
          )}

          <button className="button w-full" disabled={isPending}>
            {isPending ? "Processing document…" : "Upload document"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
