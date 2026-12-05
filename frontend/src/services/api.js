const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
  return data;
}

export const api = {
  health: () => request("/api/health"),
  config: () => request("/api/config"),
  collection: () => request("/api/collection"),
  ask: (payload) => request("/api/ask", { method: "POST", body: JSON.stringify(payload) }),
  ingest: (documents) => request("/api/ingest", {
    method: "POST", body: JSON.stringify({ documents }),
  }),
};
