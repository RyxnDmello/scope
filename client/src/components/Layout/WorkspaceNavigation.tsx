"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Folder, FileText, House } from "lucide-react";

export default function WorkspaceNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Workspace navigation" className="workspace-navigation">
      <Link
        href="/"
        aria-current={
          pathname === "/" || pathname.startsWith("/files/")
            ? "page"
            : undefined
        }
        className="nav-link"
      >
        <span className="nav-icon nav-icon-workspace">
          <House aria-hidden="true" />
        </span>
        Workspace
      </Link>

      <div className="nav-sections">
        <Link
          href="/#projects"
          className="nav-link"
          aria-current={pathname.startsWith("/projects/") ? "page" : undefined}
        >
          <span className="nav-icon nav-icon-projects">
            <Folder aria-hidden="true" />
          </span>
          Projects
        </Link>

        <Link
          href="/#documents"
          className="nav-link"
          aria-label="Standalone files"
        >
          <span className="nav-icon nav-icon-files">
            <FileText aria-hidden="true" />
          </span>
          Files
        </Link>
      </div>
    </nav>
  );
}
