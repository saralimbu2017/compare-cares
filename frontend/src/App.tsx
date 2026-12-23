import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

const PreviewPage = import.meta.env.DEV
  ? lazy(() =>
      import("./pages/PreviewPage").then((m) => ({ default: m.PreviewPage })),
    )
  : null;

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/app">
        <Routes>
          {PreviewPage && <Route path="/preview" element={<PreviewPage />} />}
          <Route
            path="*"
            element={<h1 className="font-display text-navy">Compare Cares</h1>}
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
