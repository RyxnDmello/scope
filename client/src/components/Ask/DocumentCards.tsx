import Link from "next/link";
import { FileText } from "lucide-react";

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
        <li
          key={file.id}
          className="min-w-0 rounded-lg border border-border bg-muted p-3"
        >
          <Link
            href={"/files/" + file.id}
            className="flex items-start gap-3 underline-offset-4 hover:underline"
          >
            <FileText aria-hidden="true" className="mt-1 size-5 shrink-0" />

            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">
                {file.name}
              </span>

              <span className="mt-1 block text-xs text-muted-foreground">
                {file.mimeType === "application/pdf" ? "PDF" : "TXT"} ·{" "}
                {formatFileSize(file.sizeBytes)}
              </span>
            </span>
          </Link>

          <div className="mt-2 text-xs">
            <FileStatus status={file.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
