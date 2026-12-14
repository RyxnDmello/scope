import Link from "next/link";
import FileIcon from "@components/File/FileIcon";

import FileStatus from "@components/File/FileStatus";

import type { FileDto } from "@validators/file.validator";

import { formatFileSize } from "@utils/file";

interface DocumentCardsProps {
  files: readonly FileDto[];
}

export default function DocumentCards({ files }: DocumentCardsProps) {
  return (
    <ul aria-label="Scope documents" className="document-cards">
      {files.map((file) => (
        <li key={file.id} className="document-card">
          <Link
            href={"/files/" + file.id}
            title={file.name}
            className="flex items-start gap-3 underline-offset-4 hover:underline"
          >
            <FileIcon mimeType={file.mimeType} solid />

            <span className="min-w-0">
              <span className="document-name">{file.name}</span>

              <span className="mt-1 block text-xs text-muted-foreground">
                {file.mimeType === "application/pdf" ? "PDF" : "TXT"} ·{" "}
                {formatFileSize(file.sizeBytes)}
              </span>
            </span>
          </Link>

          <div className="document-status">
            <FileStatus status={file.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
