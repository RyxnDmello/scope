import type { FileDto } from "@validators/file.validator";

interface FileStatusProps {
  status: FileDto["status"];
}

const STATUS_LABELS = {
  ready: "Ready",
  failed: "Failed",
  processing: "Processing",
  deleting: "Deleting — cleanup pending",
};

export default function FileStatus({ status }: FileStatusProps) {
  return (
    <span className="inline-flex rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
      {STATUS_LABELS[status]}
    </span>
  );
}
