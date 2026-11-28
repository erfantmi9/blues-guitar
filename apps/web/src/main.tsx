import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "@fontsource-variable/vazirmatn";
import "./styles/global.css";
import { initPwa } from "./app/pwa";
import { AppErrorBoundary } from "./app/RouteError";
import { router } from "./app/router";

// Before rendering: the install prompt event can fire early; the service worker registers in production only
initPwa();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>
      <RouterProvider router={router} />
    </AppErrorBoundary>
  </StrictMode>,
);
