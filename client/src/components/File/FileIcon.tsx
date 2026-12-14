import { File, FileText, FileType2 } from "lucide-react";

export default function FileIcon({
  mimeType,
  solid = false,
}: {
  mimeType: string;
  solid?: boolean;
}) {
  const pdf = mimeType === "application/pdf";
  const Icon = solid ? (pdf ? File : FileType2) : pdf ? FileType2 : FileText;
  return (
    <span
      className={pdf ? "file-type-icon file-type-pdf" : "file-type-icon"}
      aria-hidden="true"
    >
      <Icon fill={solid && pdf ? "currentColor" : "none"} />
    </span>
  );
}
