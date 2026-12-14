"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

import useFile from "@hooks/files/useFile";

import AskPanel from "@components/Ask/AskPanel";

import { inputIdSchema } from "@validators/auth.validator";

import { formatFileSize, formatFileDate } from "@utils/file";

import FileStatus from "./FileStatus";
import FileActions from "./FileActions";
import FileIcon from "./FileIcon";

interface FileDetailsProps {
  fileId: string;
}

export default function FileDetails({ fileId }: FileDetailsProps) {
  const { file, error, isPending, isFetching, refetch } = useFile(fileId);

  const router = useRouter();

  const refresh = () => {
    void refetch();
  };

  const parent = file?.projectId ? "/projects/" + file.projectId : "/";

  const returnToWorkspace = () => router.replace(parent);

  if (!inputIdSchema.safeParse(fileId).success) {
    return (
      <div className="page-message">
        <h1 className="text-xl font-semibold">File not found</h1>

        <Link className="mt-4 inline-block underline" href="/">
          Back to documents
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-message">
        <h1 className="text-xl font-semibold">Document unavailable</h1>

        <p role="alert" className="mt-3">
          {error.message}
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-4">
          <Link className="button-secondary" href="/">
            Back to documents
          </Link>

          <button
            className="button-secondary"
            onClick={refresh}
            disabled={isFetching}
          >
            Retry metadata
          </button>
        </div>
      </div>
    );
  }

  if (isPending || !file) {
    return (
      <p role="status" className="page-message">
        Loading document…
      </p>
    );
  }

  return (
    <div className="detail-page ask-page file-ask-page">
      <Link href={parent} className="back-link">
        <ArrowLeft aria-hidden="true" />
        {file.projectId ? "Back to project" : "Back to Workspace"}
      </Link>
      <header className="detail-header file-detail-header">
        <div className="file-identity">
          <FileIcon mimeType={file.mimeType} solid />
          <div className="min-w-0">
            <h1>{file.name}</h1>
            {file.description && (
              <p className="detail-description">{file.description}</p>
            )}
            <div className="file-metadata">
              <span className="metadata-chip metadata-type">
                {file.mimeType === "application/pdf" ? "PDF" : "TXT"}
              </span>
              <span className="metadata-chip metadata-size">
                {formatFileSize(file.sizeBytes)}
              </span>
              <span className="metadata-chip metadata-date">
                <time dateTime={file.updatedAt}>
                  {formatFileDate(file.updatedAt)}
                </time>
              </span>
            </div>
          </div>
        </div>
        <div className="file-header-controls">
          <FileStatus status={file.status} />
          <div className="detail-actions">
            <FileActions file={file} onDeleted={returnToWorkspace} />
            <button
              className="metadata-refresh"
              onClick={refresh}
              disabled={isFetching}
              aria-label="Refresh metadata"
              title="Refresh metadata"
            >
              <RefreshCw aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <AskPanel key={file.id + file.revisionId} file={file} />
    </div>
  );
}
