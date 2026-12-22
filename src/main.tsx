import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initSmoothScroll } from "./lib/motion";

// Smooth scroll must exist before any component mounts so the preloader can pause it.
initSmoothScroll();

createRoot(document.getElementById("root")!).render(<App />);
