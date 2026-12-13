"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";

import useProject from "@hooks/projects/useProject";

import AskPanel from "@components/Ask/AskPanel";
import UploadDialog from "@components/File/UploadDialog";
import FileActions from "@components/File/FileActions";
import FileStatus from "@components/File/FileStatus";

import { formatFileSize } from "@utils/file";

import { ProjectForm, DeleteProject } from "./ProjectActions";

interface ProjectDetailsProps {
  projectId: string;
  ask?: boolean;
}

export default function ProjectDetails({
  projectId,
  ask = false,
}: ProjectDetailsProps) {
  const { valid, id, detail, members } = useProject(projectId);

  const router = useRouter();

  const heading = useRef<HTMLHeadingElement>(null);

  const refresh = () => {
    void detail.refetch();
    void members.refetch();
  };

  if (!valid || detail.error || members.error) {
    return (
      <div className="page-message">
        <h1 className="text-xl font-semibold">Project unavailable</h1>

        <p role="alert" className="my-4">
          {detail.error?.message ??
            members.error?.message ??
            "Invalid project address."}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="button-secondary">
            Back to workspace
          </Link>

          {valid && (
            <button
              className="button-secondary"
              onClick={refresh}
              disabled={detail.isFetching || members.isFetching}
            >
              Retry metadata
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!detail.data || !members.data) {
    return (
      <p role="status" className="page-message">
        Loading project…
      </p>
    );
  }

  const project = detail.data;

  const page = members.data;

  return (
    <>
      <Link
        href={ask ? "/projects/" + id : "/"}
        className="mb-6 inline-block text-sm text-muted-foreground hover:underline"
      >
        {ask ? "Back to project" : "Back to workspace"}
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1
            ref={heading}
            tabIndex={-1}
            className="wrap-break-word text-2xl font-semibold"
          >
            {project.name}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {page.total} / 20 documents · all lifecycle states count
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!ask && (
            <>
              <ProjectForm project={project} />

              <DeleteProject
                project={project}
                total={page.total}
                onDeleted={() => router.replace("/")}
              />

              <UploadDialog projectId={id} disabled={page.total >= 20} />
            </>
          )}

          <button
            className="button-secondary"
            onClick={refresh}
            disabled={detail.isFetching || members.isFetching}
          >
            Refresh metadata
          </button>
        </div>
      </div>

      {project.description && (
        <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">
          {project.description}
        </p>
      )}

      {ask ? (
        <AskPanel
          project={{ kind: "project", projectId: id, files: page.files }}
        />
      ) : (
        <>
          <div className="my-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-medium">All documents</h2>

            <Link href={"/projects/" + id + "/ask"} className="button">
              Ask project
            </Link>
          </div>

          {page.total >= 20 && (
            <p role="status" className="mb-4 text-sm text-muted-foreground">
              Project capacity reached. Delete a member before uploading
              another.
            </p>
          )}

          {page.total > 0 && (
            <p className="mb-4 text-xs text-muted-foreground">
              Delete every member before deleting this project, including failed
              or deleting records.
            </p>
          )}

          {!page.total && (
            <p className="page-message rounded-lg border border-dashed border-border">
              No documents yet. Upload directly into this project.
            </p>
          )}

          <ul
            aria-label="Project documents"
            className="divide-y divide-border rounded-lg border border-border"
          >
            {page.files.map((file) => (
              <li
                key={file.id}
                className="flex flex-wrap items-center gap-3 p-4"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={"/files/" + file.id}
                    className="block truncate font-medium hover:underline"
                  >
                    {file.name}
                  </Link>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      {file.mimeType === "application/pdf" ? "PDF" : "TXT"} ·{" "}
                      {formatFileSize(file.sizeBytes)}
                    </span>

                    <FileStatus status={file.status} />
                  </div>
                </div>

                <FileActions
                  file={file}
                  onDeleted={() => heading.current?.focus()}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
