import { lazy } from "react";
import { Route, Routes } from "react-router";
import { NotFoundPage } from "../pages/not-found/NotFoundPage";
import { ScrollManager } from "./ScrollManager";

const PreviewPage = import.meta.env.DEV
  ? lazy(() =>
      import("../pages/PreviewPage").then((m) => ({ default: m.PreviewPage })),
    )
  : null;

export function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route
          path="/"
          element={<h1 className="font-display text-navy">Compare Cares</h1>}
        />
        {PreviewPage && <Route path="/preview" element={<PreviewPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
