"use client";

import { useRef } from "react";
import { FileUp } from "lucide-react";
import WorkspaceEmptyState from "@components/Layout/WorkspaceEmptyState";

import useWorkspace from "@hooks/files/useWorkspace";

import FileExplorer from "./FileExplorer";

export default function FileWorkspace() {
  const heading = useRef<HTMLHeadingElement>(null);

  const { page, error, offset, isPending, isFetching, nextPage, previousPage } =
    useWorkspace();

  const focusWorkspace = () => heading.current?.focus();

  return (
    <>
      <div className="section-heading">
        <div>
          <h2 ref={heading} tabIndex={-1} className="standalone-section-title">
            Documents
          </h2>
        </div>
      </div>

      {isPending && !error && (
        <p role="status" className="page-message">
          Loading documents…
        </p>
      )}

      {error && (
        <p role="alert" className="page-message">
          {error.message} {page ? "Your current files are still shown. " : ""}
          Files will retry automatically when this tab is visible.
        </p>
      )}

      {page && page.total === 0 && (
        <WorkspaceEmptyState
          icon={FileUp}
          title="No documents yet"
          description="Upload a PDF or TXT above to start asking questions."
        />
      )}

      {page && page.files.length > 0 && (
        <FileExplorer
          files={page.files}
          label="Documents"
          modifiedDateFormat="long"
          solidIcons
          onDeleted={focusWorkspace}
        />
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
