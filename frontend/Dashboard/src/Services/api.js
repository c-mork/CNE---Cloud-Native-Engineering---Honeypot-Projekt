

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const API_KEY = import.meta.env.VITE_DASHBOARD_KEY ;
const HONEYPOT_URL = import.meta.env.VITE_HONEYPOT_URL ?? "http://localhost:5174/";

// helps for every call: adds key and turns http errors into exceptions
async function get(path) {
    const res = await fetch(`${API_URL}/dashboard${path}`, {
        headers: {"X-API-Key": API_KEY}
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);
    return res.json();
}


export const getStatus = () => get("/status");
export const getOverview = () => get("/overview");
export const getEvents = (limit = 10) => get(`/events?limit=${limit}`);

export function getLogs({ limit = 25, offset = 0, severity = ""} = {}) {
    const params = new URLSearchParams({ limit, offset});
    if (severity) params.set("severity", severity);
    return get(`/logs?${params}`);
}
export const getTopUsernames = (limit = 10) => get(`/stats/top-usernames?limit=${limit}`);
export const getTopPasswords = (limit = 10) => get(`/stats/top-passwords?limit=${limit}`);
export const getTopIps = (limit = 10) => get(`/stats/top-ips?limit=${limit}`);
export const getClassifications = () => get("/stats/classifications");
export const getCountries = () => get(`/stats/countries`);
export const getPerDay = (days = 15) => get(`/stats/per-day?${days}`);

export async function getMap() {
    const points = await get ("/map");
    // leaflet open source map - needs lat, lng
    return points.map((p) => ({...p, position: [p.lat, p.lng] }));
}

export async function checkHoneypot() {
    try {
        await fetch(HONEYPOT_URL, {
            mode: "no-cors",
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        });
        return true;
        } catch {
        return false;
    }

}


