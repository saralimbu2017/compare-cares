import { useQuery } from "@tanstack/react-query";
import { listFacilities } from "../../api/client";

export function useFacilities(suburb: string | null) {
  return useQuery({
    queryKey: ["facilities", suburb],
    queryFn: () => listFacilities(suburb!),
    enabled: suburb !== null,
  });
}
