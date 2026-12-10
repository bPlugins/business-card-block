// First: hooks under the old names reach the new ones (utils/legacyHooks.js).
import "../utils/legacyHooks";
import { createRoot } from "react-dom/client";

import "./dashboard.scss";
import App from "./Components/App";
import { dashboardInfo } from "./utils/data";

document.addEventListener("DOMContentLoaded", () => {
  const dashboardEl = document.getElementById("bcbHelpAndDemos");
  const info = JSON.parse(dashboardEl.dataset.info);

  createRoot(dashboardEl).render(<App {...dashboardInfo(info)} />);

  dashboardEl.removeAttribute("data-info");
});
