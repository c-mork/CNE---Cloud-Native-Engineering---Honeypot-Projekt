import { ArrowUpRight } from "lucide-react";

export default function EventsTable({ events, onViewAll }) {
  return (
    <section className="panel" id="events">
      <div className="panel-header">
        <div>
          <h2>Recent events</h2>
          <p>Latest activity observed by the honeypot</p>
        </div>
        {onViewAll && (
          <button className="text-button" onClick={onViewAll}>
            View all <ArrowUpRight size={15} />
          </button>
        )}
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>TIME</th>
              <th>SOURCE IP</th>
              <th>LOCATION</th>
              <th>CLASSIFICATION</th>
              <th>SEVERITY</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td className="time-cell">
                  {new Date(e.created_at).toLocaleTimeString("de-DE")}
                </td>
                <td className="ip-cell">{e.ip}</td>
                <td>{e.city ? `${e.city}, ${e.country}` : e.country ?? "–"}</td>
                <td>{e.classification}</td>
                <td>
                  <span className={`severity ${e.severity.toLowerCase()}`}>{e.severity}</span>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr><td colSpan={5} className="time-cell">No events yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="panel-footer">Showing {events.length} most recent events</div>
    </section>
  );
}