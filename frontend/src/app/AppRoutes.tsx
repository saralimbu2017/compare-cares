import { lazy } from "react";
import { Route, Routes } from "react-router";
import { HomePage } from "../pages/home/HomePage";
import { LoginPage } from "../pages/login/LoginPage";
import { MyHomesPage } from "../pages/my-homes/MyHomesPage";
import { PendingHomesPage } from "../pages/admin/PendingHomesPage";
import { SignUpPage } from "../pages/signup/SignUpPage";
import { NotFoundPage } from "../pages/not-found/NotFoundPage";
import { ResultsPage } from "../pages/results/ResultsPage";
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
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/my-homes" element={<MyHomesPage />} />
        <Route path="/admin/homes" element={<PendingHomesPage />} />
        <Route path="/results" element={<ResultsPage />} />
        {PreviewPage && <Route path="/preview" element={<PreviewPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
