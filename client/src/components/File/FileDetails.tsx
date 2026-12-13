"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import useFile from "@hooks/files/useFile";

import AskPanel from "@components/Ask/AskPanel";

import { inputIdSchema } from "@validators/auth.validator";

import { formatFileSize, formatFileDate } from "@utils/file";

import FileStatus from "./FileStatus";
import FileActions from "./FileActions";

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
    <>
      <Link
        href={parent}
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />

        {file.projectId ? "Back to project" : "Back to documents"}
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="wrap-break-word text-2xl font-semibold tracking-tight">
            {file.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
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

        <FileActions file={file} onDeleted={returnToWorkspace} />
      </div>

      {file.description && (
        <p className="mt-5 whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">
          {file.description}
        </p>
      )}

      <button
        className="button-secondary mt-5"
        onClick={refresh}
        disabled={isFetching}
      >
        Refresh metadata
      </button>

      <AskPanel key={file.id + file.revisionId} file={file} />
    </>
  );
}
