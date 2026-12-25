import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Starts each new page at the top, and scrolls to #sections. */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const isNewPage = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else if (isNewPage && navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, hash, key, navigationType]);

  return null;
}
