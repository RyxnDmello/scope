import { Check, Circle, AlertCircle, Clock } from "lucide-react";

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
  const Icon = {
    ready: Check,
    processing: Circle,
    failed: AlertCircle,
    deleting: Clock,
  }[status];
  return (
    <span className={"file-status status-" + status}>
      <Icon aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
