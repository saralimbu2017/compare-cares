import { useQuery } from "@tanstack/react-query";
import { listReviews } from "../../api/client";

export function useReviews(facilityId: number) {
  return useQuery({
    queryKey: ["reviews", facilityId],
    queryFn: () => listReviews(facilityId),
  });
}
