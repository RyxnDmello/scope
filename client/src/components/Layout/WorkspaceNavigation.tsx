"use client";

import Link from "next/link";
import { Folder, Files } from "lucide-react";

import useProjects from "@hooks/projects/useProjects";

export default function WorkspaceNavigation() {
  const projects = useProjects();

  return (
    <nav aria-label="Workspace navigation" className="workspace-navigation">
      <Link href="/" className="mb-4 flex items-center gap-2 font-medium">
        <Files aria-hidden="true" className="size-4" />
        Workspace
      </Link>

      <div className="mb-5 flex flex-wrap gap-3 text-sm text-muted-foreground">
        <Link href="/#projects" className="hover:underline">
          Projects
        </Link>

        <Link href="/#documents" className="hover:underline">
          Standalone files
        </Link>
      </div>

      <p className="mb-2 text-xs text-muted-foreground">Recent projects</p>

      {projects.isPending && (
        <p role="status" className="text-xs text-muted-foreground">
          Loading…
        </p>
      )}

      {projects.error && (
        <p className="text-xs text-muted-foreground">
          Project links unavailable. Open Workspace to refresh.
        </p>
      )}

      <ul className="space-y-1">
        {projects.data?.projects.map((project) => (
          <li key={project.id}>
            <Link
              href={"/projects/" + project.id}
              className="flex items-center gap-2 rounded-md p-2 text-sm hover:bg-muted"
            >
              <Folder aria-hidden="true" className="size-4 shrink-0" />

              <span className="truncate">{project.name}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/#projects" className="mt-4 inline-block text-xs underline">
        View all projects
      </Link>
    </nav>
  );
}
