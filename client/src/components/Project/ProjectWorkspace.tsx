"use client";

import Link from "next/link";
import { memo, useEffect, useRef } from "react";
import { Folder, FolderClosed, MoveRight } from "lucide-react";

import useProjects from "@hooks/projects/useProjects";
import useProjectContents from "@hooks/projects/useProjectContents";
import { formatProjectDate } from "@utils/projectDate";
import type { ProjectDto } from "@validators/project.validator";
import WorkspaceEmptyState from "@components/Layout/WorkspaceEmptyState";
import { ProjectForm, DeleteProject } from "./ProjectActions";

const ProjectCard = memo(function ProjectCard({
  project,
  dateLabel,
}: {
  project: ProjectDto;
  dateLabel: string;
}) {
  const hasFiles = useProjectContents(project.id);
  return (
    <li className="project-card">
      <span
        className={
          hasFiles ? "project-icon project-icon-filled" : "project-icon"
        }
      >
        {hasFiles ? (
          <FolderClosed aria-hidden="true" />
        ) : (
          <Folder aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <Link
          className="block truncate"
          href={"/projects/" + project.id}
          title={project.name}
        >
          {project.name}
        </Link>
        {project.description && (
          <p className="project-description" title={project.description}>
            {project.description}
          </p>
        )}
      </div>
      <div className="project-card-footer">
        <span>
          <time
            dateTime={project.updatedAt}
            title={new Date(project.updatedAt).toLocaleString()}
          >
            {dateLabel}
          </time>
        </span>
        <span className="project-card-arrow" aria-hidden="true">
          <MoveRight aria-hidden="true" />
        </span>
      </div>
      <div className="project-card-actions">
        <ProjectForm project={project} />
        <DeleteProject project={project} />
      </div>
    </li>
  );
});

export default function ProjectWorkspace() {
  const query = useProjects();
  const page = query.data;
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } =
    query;

  useEffect(() => {
    if (
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError ||
      !sentinel.current ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          document.visibilityState !== "hidden" &&
          entries.some((entry) => entry.isIntersecting)
        ) {
          // Keep in-flight refetches/loads; repeated intersections share one request.
          void fetchNextPage({ cancelRefetch: false });
        }
      },
      { rootMargin: "0px 0px 160px 0px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  const now = new Date();
  return (
    <section
      id="projects"
      className="workspace-section"
      aria-labelledby="projects-title"
    >
      <div className="section-heading">
        <h2 id="projects-title" className="project-section-title">
          Projects
        </h2>
      </div>
      {query.isPending && !query.error && (
        <p role="status" className="page-message">
          Loading projects…
        </p>
      )}
      {query.error && !isFetchNextPageError && (
        <p role="alert" className="project-list-notice">
          {query.error.message}{" "}
          {page ? "Your current projects are still shown. " : ""}Projects will
          retry automatically when this tab is visible.
        </p>
      )}
      {page?.total === 0 && page.projects.length === 0 && (
        <WorkspaceEmptyState
          icon={Folder}
          title="No projects yet"
          description="Create a project above to organize related documents."
        />
      )}
      {page && page.projects.length > 0 && (
        <ul aria-label="Projects" className="project-grid">
          {page.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              dateLabel={formatProjectDate(project.updatedAt, now)}
            />
          ))}
        </ul>
      )}
      {page && page.projects.length > 0 && (
        <div className="project-list-count">
          <span>{"1–" + page.projects.length + " of " + page.total}</span>
        </div>
      )}
      <div ref={sentinel} className="project-load-sentinel">
        {query.isFetchingNextPage && (
          <p role="status" className="project-list-notice">
            Loading more projects…
          </p>
        )}
        {isFetchNextPageError && (
          <p role="alert" className="project-list-notice">
            More projects could not be loaded. Your current cards are still
            shown.
          </p>
        )}
        {hasNextPage && (
          <button
            className={
              isFetchNextPageError ? "button-secondary" : "project-load-more"
            }
            disabled={isFetching}
            onClick={() => {
              void fetchNextPage({ cancelRefetch: false });
            }}
          >
            {isFetchNextPageError ? "Retry loading more" : "Load more projects"}
          </button>
        )}
      </div>
    </section>
  );
}
