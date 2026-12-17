export default function PageHeader({ eyebrow, title }) {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      <span className="live-note">Live · refreshes automatically</span>
    </header>
  );
}