"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import {
  ArrowLeft,
  Folder,
  FolderClosed,
  MessageCircle,
  RefreshCw,
} from "lucide-react";

import useProject from "@hooks/projects/useProject";

import AskPanel from "@components/Ask/AskPanel";
import WorkspaceEmptyState from "@components/Layout/WorkspaceEmptyState";
import UploadDialog from "@components/File/UploadDialog";
import FileExplorer from "@components/File/FileExplorer";

import { formatFileSize, formatFileDate } from "@utils/file";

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
    <div
      className={
        ask
          ? "detail-page ask-page project-ask-page"
          : "detail-page project-detail-page"
      }
    >
      <Link href={ask ? "/projects/" + id : "/"} className="back-link">
        <ArrowLeft aria-hidden="true" />
        {ask ? "Back to project" : "Back to Workspace"}
      </Link>
      <header className="detail-header project-detail-header">
        <div className="project-identity">
          <span
            className={
              page.total > 0
                ? "project-heading-icon project-icon-filled"
                : "project-heading-icon"
            }
          >
            {page.total > 0 ? (
              <FolderClosed aria-hidden="true" />
            ) : (
              <Folder aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h1 ref={heading} tabIndex={-1}>
              {project.name}
            </h1>
            <p className="detail-description">
              {ask ? "Ask across project documents" : project.description}
            </p>
            <div className="project-metadata">
              <span
                className="metadata-chip project-capacity"
                title="Total files; all lifecycle states count"
              >
                {page.total} / 20 files
              </span>
              <span
                className="metadata-chip project-size"
                title="Total document size"
              >
                {formatFileSize(
                  page.files.reduce((total, file) => total + file.sizeBytes, 0),
                )}
              </span>
              <span
                className="metadata-chip project-date"
                title="Project updated"
              >
                <time dateTime={project.updatedAt}>
                  {formatFileDate(project.updatedAt)}
                </time>
              </span>
            </div>
          </div>
        </div>
        <div className="detail-actions">
          {!ask && (
            <>
              <UploadDialog
                projectId={id}
                disabled={page.total >= 20}
                triggerVariant="icon"
              />
              <Link
                href={"/projects/" + id + "/ask"}
                className="project-ask-action"
                aria-label="Ask Project"
                title="Ask project documents"
              >
                <MessageCircle aria-hidden="true" />
              </Link>
              <ProjectForm project={project} />
              <DeleteProject
                project={project}
                total={page.total}
                onDeleted={() => router.replace("/")}
              />
            </>
          )}
          <button
            className="metadata-refresh"
            onClick={refresh}
            disabled={detail.isFetching || members.isFetching}
            aria-label="Refresh metadata"
            title="Refresh metadata"
          >
            <RefreshCw aria-hidden="true" />
          </button>
        </div>
      </header>
      {ask ? (
        <AskPanel
          project={{ kind: "project", projectId: id, files: page.files }}
        />
      ) : (
        <>
          <div className="section-heading project-files-heading">
            <h2>Project Files</h2>
            <span className="text-sm text-muted-foreground">
              All lifecycle states count toward capacity
            </span>
          </div>
          {page.total >= 20 && (
            <p role="status" className="capacity-notice">
              Project capacity reached. Delete a member before uploading
              another.
            </p>
          )}
          {page.total > 0 && (
            <p className="deletion-notice">
              Delete every member before deleting this project, including failed
              or deleting records.
            </p>
          )}
          {!page.total && (
            <WorkspaceEmptyState
              icon={Folder}
              title="No documents yet"
              description="Upload a PDF or TXT directly into this project to start asking questions."
            />
          )}
          {page.total > 0 && (
            <FileExplorer
              files={page.files}
              label="Project documents"
              modifiedDateFormat="long"
              solidIcons
              onDeleted={() => heading.current?.focus()}
            />
          )}
        </>
      )}
    </div>
  );
}
