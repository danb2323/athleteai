import { Line } from "react-chartjs-2";
import { THEME } from "./ChartSetup";

// Renders a metric over time with an optional regression "trend line"
// overlay so the improving/declining story is visible at a glance.
export default function PerformanceLineChart({ labels, values, trendLine, label }) {
  const data = {
    labels,
    datasets: [
      {
        label,
        data: values,
        borderColor: THEME.lime,
        backgroundColor: "rgba(200,255,77,0.08)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: THEME.lime,
      },
      ...(trendLine
        ? [
            {
              label: "Trend",
              data: trendLine,
              borderColor: THEME.turf,
              borderDash: [6, 4],
              pointRadius: 0,
              fill: false,
              tension: 0,
            },
          ]
        : []),
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: !!trendLine, labels: { boxWidth: 12 } } },
    scales: {
      x: { grid: { color: THEME.grid } },
      y: { grid: { color: THEME.grid }, beginAtZero: true },
    },
  };

  return (
    <div className="h-64">
      <Line data={data} options={options} />
    </div>
  );
}
