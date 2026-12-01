import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { SettingsProvider } from "@/hooks/use-settings";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SettingsProvider>
      <TooltipProvider delayDuration={300}>
        <App />
      </TooltipProvider>
    </SettingsProvider>
  </StrictMode>,
);
