// Imports
// react hook, Gui updater on changes, remembers information
import { useState } from "react";

// import interactive Background Effect with the dots and lines
import ParticleBackground from "./Components/ParticleBackground.jsx";
import Sidebar from "./Components/Sidebar.jsx";
import PageHeader from "./Components/PageHeader.jsx";
import Overview from "./Pages/Overview.jsx";
import Logs from "./Pages/AttackLogs.jsx";
import Analytics from "./Pages/Analytics.jsx";
// import interactive World Map
import WorldMap from "./Pages/WorldMap.jsx";
import usePolling from "./Services/datacheck.js";
import { checkHoneypot, getStatus } from "./Services/api.js";


// Import css files for the styling
import "./App.css";


// One entry per sidebar page
const PAGES = {
  overview: { eyebrow: "SECURITY / OVERVIEW", title: "Dashboard", Component: Overview },
  logs: { eyebrow: "SECURITY / MONITORING", title: "Attack logs", Component: Logs },
  analytics: { eyebrow: "SECURITY / ANALYSIS", title: "Analytics", Component: Analytics },
  worldmap: { eyebrow: "SECURITY / MONITORING", title: "World Map", Component: WorldMap },
};

function App() {
  const [activePage, setActivePage] = useState("overview");

  // The status checks run on every page, because the sidebar is always visible
  const api = usePolling(getStatus, 5000);
  const honeypot = usePolling(checkHoneypot, 15000);

  const apiDown = Boolean(api.error);
  const apiUp = Boolean(api.data);

  const status = {
    api: {
      state: apiDown ? "offline" : apiUp ? "online" : "checking",
      detail: apiDown ? api.error.message : "FastAPI backend",
    },
    database: {
      state: apiDown ? "checking" : apiUp ? (api.data.database ? "online" : "offline") : "checking",
      detail: apiDown
        ? "unknown (API unreachable)"
        : apiUp
          ? api.data.database_mode === "cloud" ? "Neon (cloud)" : "Local Postgres"
          : "checking…",
    },
    honeypot: {
      state: honeypot.data === null ? "checking" : honeypot.data ? "online" : "offline",
      detail: "Honeypot website",
    },
  };

  const { eyebrow, title, Component } = PAGES[activePage];

  return (
    <>
      <ParticleBackground />
      <div className="app-shell">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          status={status}
          environment={api.data?.environment ?? "dev"}
        />
        <main className="main-content">
          <PageHeader eyebrow={eyebrow} title={title} />
          <Component onNavigate={setActivePage} />
          <footer>
            Cloud Native Honeypot <span>·</span> University project
          </footer>
        </main>
      </div>
    </>
  );
}

export default App;