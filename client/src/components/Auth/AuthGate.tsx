"use client";

import type { ReactNode } from "react";

import useAuthNavigation from "@hooks/auth/useAuthNavigation";

interface AuthGateProps {
  children: ReactNode;
  isProtected?: boolean;
  destination?: string;
}

export default function AuthGate({
  children,
  isProtected = true,
  destination,
}: AuthGateProps) {
  const { status, restorationError, retryRestoration } = useAuthNavigation(
    isProtected,
    destination,
  );

  if (status === "restoring") {
    return (
      <p role="status" className="page-message">
        Restoring your session…
      </p>
    );
  }

  if (status === "temporary-error") {
    return (
      <div className="page-message">
        <p role="alert">
          {restorationError?.message ??
            "Session restoration is temporarily unavailable."}
        </p>

        <button className="button mt-4" onClick={retryRestoration}>
          Retry session restoration
        </button>
      </div>
    );
  }

  if (
    (isProtected && status !== "authenticated") ||
    (!isProtected && status === "authenticated")
  ) {
    return (
      <p role="status" className="page-message">
        Redirecting…
      </p>
    );
  }

  return children;
}
