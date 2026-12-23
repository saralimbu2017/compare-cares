import { useQuery } from "@tanstack/react-query";
import { searchSuburbs } from "../../api/client";

export function useSuburbSearch(query: string) {
  const enabled = query.trim().length >= 2;
  const { data, isPending, error } = useQuery({
    queryKey: ["suburbs", query],
    queryFn: () => searchSuburbs(query),
    enabled,
  });

  return {
    suburbs: data ?? [],
    isLoading: enabled && isPending,
    error: !isPending && error ? (error as Error).message : null,
  };
}
