import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { ToastProvider } from "./components/ToastProvider";
import { AuthProvider } from "./state/AuthContext";
import { SearchProvider } from "./state/SearchContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "reactflow/dist/style.css";
import "./styles.css";
import "./admin.css";
import "./dryrun.css";
import "./heatmap.css";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 15_000,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId="462665152548-2k188jhn67devv5vedv88ldeim8vnn83.apps.googleusercontent.com">
        <BrowserRouter>
        <AuthProvider>
          <SearchProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </SearchProvider>
        </AuthProvider>
      </BrowserRouter>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
