import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchSuburbs } from "../../api/client";

export function useSuburbSearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(timer);
  }, [query]);

  const enabled = debouncedQuery.trim().length > 0;
  const { data, isPending, error } = useQuery({
    queryKey: ["suburbs", debouncedQuery],
    queryFn: () => searchSuburbs(debouncedQuery),
    enabled,
  });

  const suburbs = data ?? [];
  const isLoading = enabled && isPending;
  const hasError = !isPending && !!error;
  const noMatchesFor =
    enabled && !isLoading && !hasError && suburbs.length === 0
      ? debouncedQuery
      : null;

  return {
    suburbs,
    isLoading,
    error: hasError ? "We couldn't load suburbs. Please try again." : null,
    noMatchesFor,
  };
}
