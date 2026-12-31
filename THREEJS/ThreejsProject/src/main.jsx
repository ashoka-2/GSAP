import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import HaldenPage from "./components/sites/halden/HaldenPage.jsx";
import KitePage from "./components/sites/kite/KitePage.jsx";
import MalaPage from "./components/sites/mala/MalaPage.jsx";
import TidePage from "./components/sites/tide/TidePage.jsx";
import VetivaPage from "./components/sites/vetiva/VetivaPage.jsx";
import "./index.css";
import IndexPage from "./pages/IndexPage.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/vetiva" element={<VetivaPage />} />
        <Route path="/halden" element={<HaldenPage />} />
        <Route path="/mala" element={<MalaPage />} />
        <Route path="/kite" element={<KitePage />} />
        <Route path="/tide" element={<TidePage />} />
        <Route path="/studio" element={<App />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
