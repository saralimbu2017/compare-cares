import { useQuery } from "@tanstack/react-query";
import { listPendingHomes } from "../../api/client";

export function usePendingHomes() {
  return useQuery({
    queryKey: ["pending-homes"],
    queryFn: listPendingHomes,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}
