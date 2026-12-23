import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/app">
        <Routes>
          <Route
            path="*"
            element={<h1 className="font-display text-navy">Compare Cares</h1>}
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
