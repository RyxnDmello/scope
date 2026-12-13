import { useEffect, useState } from "react";

import useFiles from "./useFiles";

const PAGE_SIZE = 5;

export default function useWorkspace() {
  const [offset, setOffset] = useState(0);

  const { page, error, isPending, isFetching, refetch } = useFiles({
    limit: PAGE_SIZE,
    offset,
  });

  const previousPage = () =>
    setOffset((value) => Math.max(0, value - PAGE_SIZE));

  const nextPage = () => setOffset((value) => value + PAGE_SIZE);

  const refresh = () => {
    void refetch();
  };

  useEffect(() => {
    if (page && offset > 0 && offset >= page.total) {
      setOffset(
        Math.max(0, Math.floor((page.total - 1) / PAGE_SIZE) * PAGE_SIZE),
      );
    }
  }, [page, offset]);

  return {
    page,
    error,
    offset,
    isPending,
    isFetching,
    refresh,
    nextPage,
    previousPage,
  };
}
