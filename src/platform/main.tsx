import { createRoot } from "react-dom/client";
import "../styles.css";
import "./platform.css";
import { Platform } from "./Platform";

createRoot(document.getElementById("root")!).render(<Platform />);
