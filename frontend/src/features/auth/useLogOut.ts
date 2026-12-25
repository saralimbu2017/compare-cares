import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { logOut } from "../../api/client";

export function useLogOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return async function doLogOut() {
    await logOut();
    queryClient.setQueryData(["me"], null);
    void navigate("/");
  };
}
