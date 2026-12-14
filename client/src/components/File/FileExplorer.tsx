import Link from "next/link";
import type { FileDto } from "@validators/file.validator";
import { formatFileSize } from "@utils/file";
import { formatFileDate } from "@utils/fileDate";
import FileIcon from "./FileIcon";
import FileActions from "./FileActions";
import FileStatus from "./FileStatus";

export default function FileExplorer({
  files,
  label,
  onDeleted,
  modifiedDateFormat = "compact",
  solidIcons = false,
}: {
  files: readonly FileDto[];
  label: string;
  onDeleted?: () => void;
  modifiedDateFormat?: "compact" | "long";
  solidIcons?: boolean;
}) {
  return (
    <div
      className={
        solidIcons
          ? "file-explorer-scroll refined-file-explorer"
          : "file-explorer-scroll"
      }
      tabIndex={0}
      role="region"
      aria-label={label + " explorer"}
    >
      <table className="file-explorer" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">File name</th>
            <th scope="col">Type</th>
            <th scope="col">Size</th>
            <th scope="col">Status</th>
            <th scope="col">Modified</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id}>
              <td>
                <Link
                  className="file-name"
                  href={"/files/" + file.id}
                  title={file.name}
                >
                  <FileIcon mimeType={file.mimeType} solid={solidIcons} />
                  <span>{file.name}</span>
                </Link>
              </td>
              <td>{file.mimeType === "application/pdf" ? "PDF" : "TXT"}</td>
              <td>{formatFileSize(file.sizeBytes)}</td>
              <td>
                <FileStatus status={file.status} />
              </td>
              <td>
                <time dateTime={file.updatedAt}>
                  {modifiedDateFormat === "long"
                    ? formatFileDate(file.updatedAt)
                    : new Intl.DateTimeFormat("en", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(file.updatedAt))}
                </time>
              </td>
              <td>
                <FileActions file={file} onDeleted={onDeleted} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
