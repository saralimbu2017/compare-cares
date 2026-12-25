import { useLocation, useNavigate, useSearchParams } from "react-router";

/** Which home's details are open, kept in the address (?facility=3). */
export function useDetailsPanel() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const facilityId = Number(params.get("facility")) || null;

  function open(id: number) {
    setParams(
      (current) => {
        current.set("facility", String(id));
        return current;
      },
      { state: { openedFromResults: true } },
    );
  }

  function close() {
    // Opened from the list: go back, so Back isn't needed twice afterwards.
    if (location.state?.openedFromResults) {
      void navigate(-1);
      return;
    }
    // Opened from a shared link: there's no list to go back to.
    setParams(
      (current) => {
        current.delete("facility");
        return current;
      },
      { replace: true },
    );
  }

  return { facilityId, open, close };
}
