// Thin HTTP client for the Python analytics microservice. Keeping this in
// one place means the rest of the backend never deals with fetch/URLs
// directly — it just calls e.g. analyticsClient.getTrends(payload).
const BASE_URL = process.env.ANALYTICS_SERVICE_URL || "http://localhost:8000";

const post = async (path, body) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Analytics service error (${res.status}): ${text}`);
  }
  return res.json();
};

// Performance trend lines + linear-regression "improvement" slope per metric.
export const getTrends = (matches) => post("/analyze/trends", { matches });

// Aggregated monthly rollups (goals, assists, avg rating, minutes, etc).
export const getMonthlySummary = (matches) => post("/analyze/monthly", { matches });

// Side-by-side comparison of N players' aggregate stats + a radar/bar chart.
export const comparePlayers = (players) => post("/analyze/compare", { players });

// Generates a base64 PNG chart (matplotlib) for embedding in the dashboard
// or a PDF/CSV export.
export const generateChart = (matches, metric) =>
  post("/analyze/chart", { matches, metric });

// Builds a structured report (used by the "export report" coach feature).
export const generateReport = (athlete, matches) =>
  post("/analyze/report", { athlete, matches });
