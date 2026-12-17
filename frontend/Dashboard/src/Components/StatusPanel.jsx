function Row({ label, state, detail }) {
  return (
    <div className="status-row">
      <span className={`status-dot ${state}`} />
      <div>
        <strong>{label}</strong>
        <span>{detail}</span>
      </div>
    </div>
  );
}

export default function StatusPanel({ status, environment }) {
  return (
    <div className="status-panel">
      <p className="status-title">SYSTEM STATUS · {environment.toUpperCase()}</p>
      <Row label="API" state={status.api.state} detail={status.api.detail} />
      <Row label="Database" state={status.database.state} detail={status.database.detail} />
      <Row label="Honeypot site" state={status.honeypot.state} detail={status.honeypot.detail} />
    </div>
  );
}