import { useEffect, useState } from "react";

// fetcher: an async function. deps: when they change, loading restarts.
export default function usePolling(fetcher, intervalMs = 10000, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;          // ignore answers that arrive after we left the page

    async function load() {
      try {
        const result = await fetcher();
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e);
      }
    }

    load();
    const timer = setInterval(load, intervalMs);
    return () => {                  // cleanup: stop the timer when the page closes
      cancelled = true;
      clearInterval(timer);
    };

  }, deps);

  return { data, error };
}