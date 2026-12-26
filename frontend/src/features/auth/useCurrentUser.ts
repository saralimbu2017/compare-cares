import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "../../api/client";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: getCurrentUser,
  });
}
