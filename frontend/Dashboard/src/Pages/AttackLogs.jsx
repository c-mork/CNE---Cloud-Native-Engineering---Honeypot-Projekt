import { useState } from "react";
import usePolling from "../Services/datacheck.js";
import { getLogs } from "../Services/api.js";

const PAGE_SIZE = 25;
const FILTERS = ["", "High", "Medium", "Low"];
const CLIENT_BADGE = { human: "low", suspicious: "medium", bot: "high" };

export default function Logs() {
  const [severity, setSeverity] = useState("");
  const [page, setPage] = useState(0);

  // deps: reload immediately when the page or filter changes
  const { data, error } = usePolling(
    () => getLogs({ limit: PAGE_SIZE, offset: page * PAGE_SIZE, severity }),
    10000,
    [page, severity]
  );

  const total = data?.total ?? 0;
  const items = data?.items ?? [];
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function changeFilter(value) {
    setSeverity(value);
    setPage(0);          // a new filter starts at the first page
  }

  return (
    <section className="panel logs-panel">
      <div className="panel-header">
        <div>
          <h2>Attack logs</h2>
          <p>{total} recorded attempts{severity && ` with severity ${severity}`}</p>
        </div>
      </div>

      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f || "all"} className={`chip ${severity === f ? "active" : ""}`}
            onClick={() => changeFilter(f)}>
            {f || "All"}
          </button>
        ))}
      </div>

      {error && <p className="error-note">Could not load logs ({error.message})</p>}

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>TIME</th><th>SOURCE IP</th><th>LOCATION</th><th>USERNAME</th>
              <th>CLASSIFICATION</th><th>SEVERITY</th><th>CLIENT</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td className="time-cell">{new Date(r.created_at).toLocaleString("de-DE")}</td>
                <td className="ip-cell">{r.ip}</td>
                <td>{r.city ? `${r.city}, ${r.country}` : r.country ?? "–"}</td>
                <td title={r.user_agent ?? ""}>{r.username.slice(0, 40) || "(empty)"}</td>
                <td>{r.classification}</td>
                <td><span className={`severity ${r.severity.toLowerCase()}`}>{r.severity}</span></td>
                <td><span className={`severity ${CLIENT_BADGE[r.client_type]}`}>{r.client_type}</span></td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={7} className="time-cell">No attempts found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <button className="chip" disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button>
        <span>Page {page + 1} of {pageCount}</span>
        <button className="chip" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </section>
  );
}