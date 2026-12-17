import BarList from "../Components/BarList.jsx";
import usePolling from "../Services/datacheck.js";
import {
  getClassifications, getCountries, getPerDay,
  getTopIps, getTopPasswords, getTopUsernames,
} from "../Services/api.js";

// The API returns {value, count}; the bars expect {label, count}
const toBars = (rows) => rows.map((r) => ({ label: String(r.value ?? ""), count: r.count }));

async function loadAll() {
  // All six requests run in parallel
  const [classes, countries, users, passwords, ips, days] = await Promise.all([
    getClassifications(), getCountries(), getTopUsernames(), getTopPasswords(), getTopIps(), getPerDay(14),
  ]);
  return {
    classes: toBars(classes),
    countries: toBars(countries),
    users: toBars(users),
    passwords: toBars(passwords),
    ips: toBars(ips),
    days: days.map((d) => ({
      label: new Date(d.day).toLocaleDateString("de-DE"),
      count: d.count,
    })),
  };
}

export default function Analytics() {
  const { data, error } = usePolling(loadAll, 15000);
  const d = data ?? { classes: [], countries: [], users: [], passwords: [], ips: [], days: [] };

  return (
    <>
      {error && <p className="error-note">Could not load analytics ({error.message})</p>}
      <div className="analytics-grid">
        <BarList title="Attack types" subtitle="Classification of all attempts" items={d.classes} />
        <BarList title="Attempts per day" subtitle="Last 14 days" items={d.days} />
        <BarList title="Top usernames" subtitle="Most tried usernames" items={d.users} />
        <BarList title="Top passwords" subtitle="Most tried passwords" items={d.passwords} />
        <BarList title="Top source IPs" subtitle="Most active addresses" items={d.ips} />
        <BarList title="Top countries" subtitle="From GeoIP lookups" items={d.countries} />
      </div>
    </>
  );
}