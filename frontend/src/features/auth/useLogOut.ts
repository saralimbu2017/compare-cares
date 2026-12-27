import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { logOut } from "../../api/client";

export function useLogOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function doLogOut() {
    setError("");
    try {
      await logOut();
      void navigate("/");
      queryClient.setQueryData(["me"], null);
      queryClient.removeQueries({ queryKey: ["my-homes"] });
      queryClient.removeQueries({ queryKey: ["pending-homes"] });
    } catch {
      setError("We couldn't log you out. Please try again.");
    }
  }

  return { logOut: doLogOut, error };
}
