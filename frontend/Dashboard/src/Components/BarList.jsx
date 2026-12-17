export default function BarList({ title, subtitle, items }) {
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      <div className="bar-list">
        {items.length === 0 && <p className="bar-empty">No data yet</p>}
        {items.map((item, index) => (
          <div className="bar-row" key={`${item.label}-${index}`}>
            <span className="bar-label" title={item.label}>
              {item.label || "(empty)"}
            </span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
            </div>
            <span className="bar-count">{item.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}