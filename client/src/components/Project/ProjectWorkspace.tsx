"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Folder, RefreshCw } from "lucide-react";

import useProjects from "@hooks/projects/useProjects";

import { ProjectForm, DeleteProject } from "./ProjectActions";

export default function ProjectWorkspace() {
  const [offset, setOffset] = useState(0);

  const query = useProjects({ limit: 5, offset });

  const page = query.data;

  useEffect(() => {
    if (page && offset > 0 && offset >= page.total) {
      setOffset(Math.max(0, Math.floor((page.total - 1) / 5) * 5));
    }
  }, [page, offset]);

  return (
    <section id="projects" className="mb-12" aria-labelledby="projects-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="projects-title" className="text-2xl font-semibold">
            Your workspace
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Private documents and collections. Answers grounded in their
            sources.
          </p>
        </div>

        <ProjectForm />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-medium">
          Projects{page ? " · " + page.total : ""}
        </h2>

        <button
          className="button-secondary"
          disabled={query.isFetching}
          onClick={() => {
            void query.refetch();
          }}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh projects
        </button>
      </div>

      {query.isPending && !query.error && (
        <p role="status" className="page-message">
          Loading projects…
        </p>
      )}

      {query.error && (
        <p role="alert" className="page-message">
          {query.error.message} Use Refresh projects to try again.
        </p>
      )}

      {page?.total === 0 && (
        <p className="page-message rounded-lg border border-dashed border-border">
          No projects yet. Create one to collect documents.
        </p>
      )}

      {page && page.projects.length > 0 && (
        <ul
          aria-label="Projects"
          className="divide-y divide-border rounded-lg border border-border"
        >
          {page.projects.map((project) => (
            <li key={project.id} className="flex items-center gap-3 p-4">
              <Folder
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground"
              />

              <div className="min-w-0 flex-1">
                <Link
                  className="block truncate font-medium hover:underline"
                  href={"/projects/" + project.id}
                >
                  {project.name}
                </Link>

                {project.description && (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {project.description}
                  </p>
                )}
              </div>

              <ProjectForm project={project} />

              <DeleteProject project={project} />
            </li>
          ))}
        </ul>
      )}

      {page && page.total > 0 && (
        <nav
          aria-label="Project pages"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <span className="text-muted-foreground">
            {offset + 1}–{Math.min(offset + page.projects.length, page.total)}{" "}
            of {page.total}
          </span>

          <div className="flex gap-2">
            <button
              className="button-secondary"
              disabled={!offset || query.isFetching}
              onClick={() => setOffset((value) => Math.max(0, value - 5))}
            >
              Previous
            </button>

            <button
              className="button-secondary"
              disabled={offset + page.limit >= page.total || query.isFetching}
              onClick={() => setOffset((value) => value + 5)}
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}
