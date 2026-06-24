import { Radar } from "react-chartjs-2";
import { THEME } from "./ChartSetup";

const PALETTE = [THEME.lime, THEME.turf, THEME.warn, "#5BA4FF"];
const METRICS = [
  { key: "avgRating", label: "Rating", scale: 10 },
  { key: "goalsPerMatch", label: "Goals", scale: 2 },
  { key: "assistsPerMatch", label: "Assists", scale: 2 },
  { key: "tacklesPerMatch", label: "Tackles", scale: 5 },
  { key: "passAccuracy", label: "Pass %", scale: 100 },
];

// Normalizes each metric to 0-100 so very different scales (a 0-10 rating vs
// a 0-100 pass %) are comparable on a single radar.
export default function ComparisonRadarChart({ players }) {
  const data = {
    labels: METRICS.map((m) => m.label),
    datasets: players.slice(0, 4).map((p, i) => ({
      label: p.name,
      data: METRICS.map((m) => Math.min(100, ((p[m.key] || 0) / m.scale) * 100)),
      borderColor: PALETTE[i],
      backgroundColor: `${PALETTE[i]}22`,
      pointBackgroundColor: PALETTE[i],
    })),
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        grid: { color: THEME.grid },
        angleLines: { color: THEME.grid },
        pointLabels: { color: "#8B9893" },
        ticks: { display: false },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
  };
  return (
    <div className="h-80">
      <Radar data={data} options={options} />
    </div>
  );
}
