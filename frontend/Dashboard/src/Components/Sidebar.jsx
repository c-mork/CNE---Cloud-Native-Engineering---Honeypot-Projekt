import { Activity, Globe2, LayoutDashboard, ScrollText, ShieldAlert } from "lucide-react";
import StatusPanel from "./StatusPanel.jsx";

// Sidebar names with logos
const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "logs", label: "Attack logs", icon: ScrollText },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "worldmap", label: "World Map", icon: Globe2 },
];

export default function Sidebar({ activePage, onNavigate, status, environment }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><ShieldAlert size={23} /></div>
        <div>
          <strong>PollyPod</strong>
          <span>SECURITY CONSOLE</span>
        </div>
      </div>

      <p className="nav-label">MONITORING</p>
      <nav>
        {NAV.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className={`nav-item ${activePage === id ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(id);
            }}
          >
            <Icon size={18} /> {label}
          </a>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <StatusPanel status={status} environment={environment} />
      </div>
    </aside>
  );
}