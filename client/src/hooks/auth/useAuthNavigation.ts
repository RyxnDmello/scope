import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import useAuth from "./useAuth";

import { safeDestination } from "@utils/navigation";

/** Navigation follows the single session authority after restoration settles. */
export default function useAuthNavigation(
  isProtected: boolean,
  destination = "/",
) {
  const router = useRouter();

  const pathname = usePathname();

  const { status, restore, restorationError } = useAuth();

  const retryRestoration = () => {
    void restore().catch(() => {});
  };

  useEffect(() => {
    if (isProtected && status === "unauthenticated") {
      const returnTo = safeDestination(pathname);

      router.replace("/login?returnTo=" + encodeURIComponent(returnTo));
    }

    if (!isProtected && status === "authenticated") {
      router.replace(safeDestination(destination));
    }
  }, [isProtected, destination, status, pathname, router]);

  return {
    status,
    restorationError,
    retryRestoration,
  };
}
