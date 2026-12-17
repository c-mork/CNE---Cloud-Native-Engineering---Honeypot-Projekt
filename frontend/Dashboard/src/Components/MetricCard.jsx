export default function MetricCard({ title, icon, value, note }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        {icon}
      </div>
      <strong className="metric-value">{value}</strong>
      <span className="metric-note">{note}</span>
    </article>
  );
}