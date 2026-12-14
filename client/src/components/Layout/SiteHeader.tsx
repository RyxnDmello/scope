"use client";

import Link from "next/link";
import Image from "next/image";
import { LogOut } from "lucide-react";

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

      <header
        className={status === "authenticated" ? "site-shell" : "site-brand"}
      >
        <div className="shell-brand">
          <Link href="/" className="brand-link w-8">
            <Image
              src="/logo/logo.png"
              alt="Scope"
              width={48}
              height={48}
              className="scope-logo"
              priority
              unoptimized
            />
          </Link>
        </div>

        {status === "authenticated" && <WorkspaceNavigation />}

        {status === "authenticated" && (
          <div className="shell-account">
            <span className="account-avatar" aria-hidden="true">
              {Array.from(user?.name.trim() ?? "")[0]?.toLocaleUpperCase()}
            </span>
            <div className="account-identity">
              <span title={user?.name}>{user?.name}</span>
              <span title={user?.email}>{user?.email}</span>
            </div>

            <button
              className="icon-button"
              aria-label="Log out"
              title="Log out"
              onClick={handleLogout}
              disabled={isPending}
            >
              <LogOut aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </header>

      {error && (
        <p role="alert" className="logout-error">
          Local session cleared. Server logout could not be confirmed:{" "}
          {error.message}
        </p>
      )}
    </>
  );
}
