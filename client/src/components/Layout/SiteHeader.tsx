"use client";

import Link from "next/link";
import { Files, LogOut } from "lucide-react";

import useAuth from "@hooks/auth/useAuth";

import WorkspaceNavigation from "./WorkspaceNavigation";

/** Stays mounted across logout so revocation failures remain visible. */
export default function SiteHeader() {
  const { user, status, logout, isPending, error } = useAuth();

  const handleLogout = () => {
    void logout().catch(() => {});
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <Files aria-hidden="true" className="size-5" />
            Scope
          </Link>

          {status === "authenticated" && (
            <div className="flex min-w-0 items-center gap-4">
              <span className="max-w-40 truncate text-sm text-muted-foreground">
                {user?.name}
              </span>

              <button
                className="button-secondary"
                onClick={handleLogout}
                disabled={isPending}
              >
                <LogOut aria-hidden="true" className="size-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      {status === "authenticated" && <WorkspaceNavigation />}

      {error && (
        <p
          role="alert"
          className="mx-auto max-w-6xl px-5 py-3 text-sm text-red-300"
        >
          Local session cleared. Server logout could not be confirmed:{" "}
          {error.message}
        </p>
      )}
    </>
  );
}
