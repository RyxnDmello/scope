import type { LucideIcon } from "lucide-react";

export default function WorkspaceEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="workspace-empty-state">
      <span className="workspace-empty-icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="min-w-0">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}
