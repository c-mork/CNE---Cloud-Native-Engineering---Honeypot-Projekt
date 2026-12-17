import { Clock, Network, ScrollText, ShieldAlert } from "lucide-react";
import MetricCard from "../Components/MetricCard.jsx";
import EventsTable from "../Components/EventsTable.jsx";
import usePolling from "../Services/datacheck.js";
import { getEvents, getOverview } from "../Services/api.js";

export default function Overview({ onNavigate }) {
  const overview = usePolling(getOverview, 10000);
  const events = usePolling(() => getEvents(10), 10000);
  const o = overview.data;

  return (
    <>
      <section className="welcome-row">
        <div>
          <h2>Security overview</h2>
          <p>Monitor activity detected by your honeypot service.</p>
        </div>
      </section>

      {(overview.error || events.error) && (
        <p className="error-note">
          Could not load data ({(overview.error ?? events.error).message}). Check the API and the key.
        </p>
      )}

      <section className="metrics">
        <MetricCard title="Total events" icon={<ScrollText size={19} />}
          value={o?.total_events ?? "–"} note="Recorded attempts" />
        <MetricCard title="Unique sources" icon={<Network size={19} />}
          value={o?.unique_sources ?? "–"} note="Distinct source IPs" />
        <MetricCard title="High severity" icon={<ShieldAlert size={19} />}
          value={o?.high_severity ?? "–"} note="Classified as high" />
        <MetricCard title="Last 24 hours" icon={<Clock size={19} />}
          value={o?.events_last_24h ?? "–"} note="Attempts in the last day" />
      </section>

      <EventsTable events={events.data ?? []} onViewAll={() => onNavigate("logs")} />
    </>
  );
}