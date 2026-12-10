import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { deskAsset } from "./desk/siteUrl";
import "./styles.css";

document.documentElement.style.setProperty(
  "--desk-lotus-mark-url",
  `url("${deskAsset("lotus-mark.png")}")`,
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
