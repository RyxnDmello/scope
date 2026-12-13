"use client";

import Link from "next/link";
import { useRef } from "react";
import { FileText, RefreshCw } from "lucide-react";

import useWorkspace from "@hooks/files/useWorkspace";

import { formatFileSize, formatFileDate } from "@utils/file";

import FileStatus from "./FileStatus";
import FileActions from "./FileActions";
import UploadDialog from "./UploadDialog";

export default function FileWorkspace() {
  const heading = useRef<HTMLHeadingElement>(null);

  const {
    page,
    error,
    offset,
    isPending,
    isFetching,
    refresh,
    nextPage,
    previousPage,
  } = useWorkspace();

  const focusWorkspace = () => heading.current?.focus();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight"
          >
            Standalone files
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Private files. Answers grounded in their sources.
          </p>
        </div>

        <UploadDialog />
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>{page ? page.total + " documents" : "Workspace"}</p>

        <button
          className="button-secondary"
          onClick={refresh}
          disabled={isFetching}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </button>
      </div>

      {isPending && !error && (
        <p role="status" className="page-message">
          Loading documents…
        </p>
      )}

      {error && (
        <p role="alert" className="page-message">
          {error.message} Use Refresh to try again.
        </p>
      )}

      {page && page.total === 0 && (
        <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
          <FileText
            aria-hidden="true"
            className="mx-auto mb-4 size-8 text-muted-foreground"
          />

          <h2 className="font-medium">No documents yet</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Upload a PDF or TXT to ask your first question.
          </p>
        </div>
      )}

      {page && page.files.length > 0 && (
        <ul
          aria-label="Documents"
          className="divide-y divide-border rounded-lg border border-border"
        >
          {page.files.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-3 px-4 py-4 sm:gap-5 sm:px-5"
            >
              <FileText
                aria-hidden="true"
                className="hidden size-6 shrink-0 text-muted-foreground sm:block"
              />

              <div className="min-w-0 flex-1">
                <Link
                  href={"/files/" + file.id}
                  className="block truncate font-medium underline-offset-4 hover:underline"
                >
                  {file.name}
                </Link>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                  <span>
                    {file.mimeType === "application/pdf" ? "PDF" : "TXT"} ·{" "}
                    {formatFileSize(file.sizeBytes)}
                  </span>

                  <FileStatus status={file.status} />

                  <time dateTime={file.updatedAt}>
                    Modified {formatFileDate(file.updatedAt)}
                  </time>
                </div>
              </div>

              <FileActions file={file} onDeleted={focusWorkspace} />
            </li>
          ))}
        </ul>
      )}

      {page && page.total > 0 && (
        <nav
          aria-label="Document pages"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <span className="text-muted-foreground">
            {offset + 1}–{Math.min(offset + page.files.length, page.total)} of{" "}
            {page.total}
          </span>

          <div className="flex gap-2">
            <button
              className="button-secondary"
              disabled={offset === 0 || isFetching}
              onClick={previousPage}
            >
              Previous
            </button>

            <button
              className="button-secondary"
              disabled={offset + page.limit >= page.total || isFetching}
              onClick={nextPage}
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
